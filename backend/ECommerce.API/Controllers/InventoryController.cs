using ECommerce.API.Data;
using ECommerce.API.DTOs;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/admin/inventory")]
[Authorize(Roles = "Admin")]

public class InventoryController(
    AppDbContext db,
    InventoryService service) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetInventory()
    {
        var products = await db.Products
            .AsNoTracking()
            .OrderBy(p => p.Name)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Stock,
                p.Price,
                CategoryName = p.Category.Name
            })
            .ToListAsync();

        return Ok(products.Select(p => new
        {
            p.Id,
            p.Name,
            p.Stock,
            p.Price,
            p.CategoryName,

            Status = InventoryRules.GetStatus(p.Stock)
        }));
    }

    [HttpPost("{id:int}/adjust")]
    public async Task<IActionResult> AdjustStock(
        int id, StockAdjustmentRequest request)
    {
        if (request.Quantity == 0 ||
            string.IsNullOrWhiteSpace(request.Reason))
        {
            return BadRequest(new
            {
                message = "Enter quantity and reason"
            });
        }

        var result = await service.AdjustStock(
            id,
            request.Quantity,
            request.Reason);

        if (result == "NotFound")
        {
            return NotFound();
        }

        if (result == "InvalidStock")
        {
            return Conflict(new
            {
                message = "Invalid stock adjustment"
            });
        }

        return Ok(new
        {
            message = "Stock updated successfully"
        });
    }

    [HttpGet("history")]
    public async Task<IActionResult> GetHistory()
    {
        var history = await db.Inventories
            .AsNoTracking()
            .OrderByDescending(i => i.UpdatedAt)
            .ThenByDescending(i => i.Id)
            .Take(100)
            .Select(i => new
            {
                i.Id,

                ProductName = i.Product.Name,

                i.PreviousStock,

                i.QuantityChanged,

                i.CurrentStock,

                i.Reason,

                i.UpdatedAt
            })
            .ToListAsync();

        return Ok(history);
    }
}