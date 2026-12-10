using ECommerce.API.Data;
using ECommerce.API.DTOs;
using ECommerce.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/cart")]
[Authorize(Roles = "Customer")]
public class CartController(AppDbContext db)
    : ControllerBase
{
    private bool TryUserId(out int id)
    {
        return int.TryParse(
            User.FindFirst("sub")?.Value, out id);
    }

    // View Cart

    [HttpGet]
    public async Task<IActionResult> GetCart()
    {
        if (!TryUserId(out var userId))
            return Unauthorized();

        var items = await db.CartItems
            .AsNoTracking()
            .Where(i => i.Cart.UserId == userId)
            .Select(i => new
            {
                i.Id,
                i.ProductId,
                Name = i.Product.Name,
                Price = i.Product.Price,
                Stock = i.Product.Stock,
                i.Quantity,
                Total = i.Product.Price * i.Quantity
            })
            .ToListAsync();

        return Ok(new
        {
            items,
            totalAmount = items.Sum(i => i.Total)
        });
    }

    // Add Product to Cart

    [HttpPost("items")]
    public async Task<IActionResult> AddItem(
        AddCartItemRequest request)
    {
        if (!TryUserId(out var userId))
            return Unauthorized();

        var product = await db.Products
            .FindAsync(request.ProductId);

        if (product == null)
            return NotFound(new
            {
                message = "Product not found"
            });

        var cart = await db.Carts
            .Include(c => c.Items)
            .SingleOrDefaultAsync(c =>
                c.UserId == userId);

        var item = cart?.Items.FirstOrDefault(i =>
            i.ProductId == request.ProductId);

        long quantity = (long)(item?.Quantity ?? 0)
            + request.Quantity;

        if (quantity > product.Stock)
            return BadRequest(new
            {
                message = "Insufficient stock"
            });

        if (cart == null)
        {
            cart = new Cart
            {
                UserId = userId
            };

            db.Carts.Add(cart);
        }

        if (item == null)
        {
            cart.Items.Add(new CartItem
            {
                ProductId = request.ProductId,
                Quantity = request.Quantity
            });
        }
        else
        {
            item.Quantity = (int)quantity;
        }

        await db.SaveChangesAsync();

        return Ok(new
        {
            message = "Product added to cart"
        });
    }

    // Update Quantity

    [HttpPut("items/{productId:int}")]
    public async Task<IActionResult> UpdateItem(
        int productId,
        UpdateCartItemRequest request)
    {
        if (!TryUserId(out var userId))
            return Unauthorized();

        var item = await db.CartItems
            .Include(i => i.Product)
            .SingleOrDefaultAsync(i =>
                i.Cart.UserId == userId &&
                i.ProductId == productId);

        if (item == null)
            return NotFound();

        if (request.Quantity > item.Product.Stock)
            return BadRequest(new
            {
                message = "Insufficient stock"
            });

        item.Quantity = request.Quantity;

        await db.SaveChangesAsync();

        return Ok(new
        {
            message = "Cart updated successfully"
        });
    }

    // Remove Item

    [HttpDelete("items/{productId:int}")]
    public async Task<IActionResult> RemoveItem(
        int productId)
    {
        if (!TryUserId(out var userId))
            return Unauthorized();

        var item = await db.CartItems
            .SingleOrDefaultAsync(i =>
                i.Cart.UserId == userId &&
                i.ProductId == productId);

        if (item == null)
            return NotFound();

        db.CartItems.Remove(item);

        await db.SaveChangesAsync();

        return NoContent();
    }
}