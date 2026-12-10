using System.Data;
using ECommerce.API.Data;
using ECommerce.API.DTOs;
using ECommerce.API.Models;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/orders")]
[Authorize(Roles = "Customer")]
public class OrdersController(AppDbContext db)
    : ControllerBase
{
    private bool TryUserId(out int id)
    {
        return int.TryParse(
            User.FindFirst("sub")?.Value, out id);
    }

    // Checkout

    [HttpPost("checkout")]
    public async Task<IActionResult> Checkout(
        CheckoutRequest request)
    {
        if (!TryUserId(out var userId))
            return Unauthorized();

        var notes = request.Notes ?? new List<string>();

        if (request.Address.Trim().Length < 10 ||
            notes.Count > 3 ||
            notes.Any(n => n == null || n.Length > 100))
        {
            return BadRequest(new
            {
                message = "Invalid address or delivery notes"
            });
        }

        await using var transaction =
            await db.Database.BeginTransactionAsync(
                IsolationLevel.Serializable);

        var cart = await db.Carts
            .Include(c => c.Items)
            .ThenInclude(i => i.Product)
            .SingleOrDefaultAsync(c => c.UserId == userId);

        if (cart == null || cart.Items.Count == 0)
        {
            return BadRequest(new
            {
                message = "Your cart is empty"
            });
        }

        foreach (var item in cart.Items)
        {
            if (!OrderRules.HasStock(
                item.Product.Stock, item.Quantity))
            {
                return BadRequest(new
                {
                    message = $"Insufficient stock: {item.Product.Name}"
                });
            }
        }

        var order = new ShopOrder
        {
            UserId = userId,
            Address = request.Address.Trim(),
            Phone = request.Phone,
            Notes = string.Join("; ", notes),
            OrderDate = DateTime.UtcNow,
            Status = "Placed"
        };

        foreach (var item in cart.Items)
        {
            order.Items.Add(new OrderItem
            {
                ProductId = item.ProductId,
                ProductName = item.Product.Name,
                Price = item.Product.Price,
                Quantity = item.Quantity
            });

            order.TotalAmount += OrderRules.CalculateTotal(
                item.Product.Price, item.Quantity);

            item.Product.Stock -= item.Quantity;
        }

        order.Payment = new Payment
        {
            Amount = order.TotalAmount,
            Method = request.PaymentMethod,

            Status = request.PaymentMethod == "COD"
                ? "Pending"
                : "SimulatedPaid"
        };

        db.Orders.Add(order);

        db.CartItems.RemoveRange(cart.Items);

        await db.SaveChangesAsync();

        await transaction.CommitAsync();

        return StatusCode(201, new
        {
            message = "Order placed successfully",
            orderId = order.Id,
            order.TotalAmount,
            order.Status
        });
    }

    // Customer Order History

    [HttpGet]
    public async Task<IActionResult> GetOrders()
    {
        if (!TryUserId(out var userId))
            return Unauthorized();

        var orders = await db.Orders
            .AsNoTracking()
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.OrderDate)
            .Select(o => new
            {
                o.Id,
                o.OrderDate,
                o.Address,
                o.TotalAmount,
                o.Status,

                PaymentMethod = o.Payment.Method,
                PaymentStatus = o.Payment.Status,

                Items = o.Items.Select(i => new
                {
                    i.ProductName,
                    i.Price,
                    i.Quantity,
                    Total = i.Price * i.Quantity
                }).ToList()
            })
            .ToListAsync();

        return Ok(orders);
    }

    // Cancel Order

    [HttpPost("{id:int}/cancel")]
    public async Task<IActionResult> CancelOrder(int id)
    {
        if (!TryUserId(out var userId))
            return Unauthorized();

        await using var transaction =
            await db.Database.BeginTransactionAsync(
                IsolationLevel.Serializable);

        var order = await db.Orders
            .Include(o => o.Items)
            .ThenInclude(i => i.Product)
            .Include(o => o.Payment)
            .SingleOrDefaultAsync(o =>
                o.Id == id && o.UserId == userId);

        if (order == null)
            return NotFound();

        if (!OrderRules.CanCancel(order.Status))
        {
            return BadRequest(new
            {
                message = "This order cannot be cancelled"
            });
        }

        foreach (var item in order.Items)
        {
            if ((long)item.Product.Stock +
                item.Quantity > int.MaxValue)
            {
                return Conflict(new
                {
                    message = "Stock limit exceeded"
                });
            }
        }

        foreach (var item in order.Items)
        {
            item.Product.Stock += item.Quantity;
        }

        order.Status = "Cancelled";

        order.Payment.Status =
            order.Payment.Status == "SimulatedPaid"
            ? "SimulatedRefunded"
            : "Cancelled";

        await db.SaveChangesAsync();

        await transaction.CommitAsync();

        return Ok(new
        {
            message = "Order cancelled successfully"
        });
    }
}