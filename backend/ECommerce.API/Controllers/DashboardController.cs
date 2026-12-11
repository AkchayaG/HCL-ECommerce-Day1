using ECommerce.API.Data;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/admin/dashboard")]
[Authorize(Roles = "Admin")]

public class DashboardController(AppDbContext db)
    : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetDashboard()
    {
        var totalProducts =
            await db.Products.CountAsync();

        var totalCategories =
            await db.Categories.CountAsync();

        var totalCustomers =
            await db.Users.CountAsync(
                u => u.Role == "Customer");

        var totalOrders =
            await db.Orders.CountAsync();

        var placedOrders =
            await db.Orders.CountAsync(
                o => o.Status == "Placed");

        var cancelledOrders =
            await db.Orders.CountAsync(
                o => o.Status == "Cancelled");

        var totalStock =
            await db.Products.SumAsync(
                p => (long)p.Stock);

        var lowStockProducts =
            await db.Products.CountAsync(
                p => p.Stock > 0 &&
                p.Stock <= InventoryRules.LowStockLimit);

        var outOfStockProducts =
            await db.Products.CountAsync(
                p => p.Stock == 0);

        var totalSales = await db.Orders
            .Where(o => o.Status == "Placed")
            .SumAsync(o => (decimal?)o.TotalAmount)
            ?? 0m;

        var categorySummary = await db.Products
            .GroupBy(p => new
            {
                p.CategoryId,
                p.Category.Name
            })
            .Select(g => new
            {
                CategoryName = g.Key.Name,

                ProductCount = g.Count(),

                TotalStock = g.Sum(p => (long)p.Stock)
            })
            .OrderBy(g => g.CategoryName)
            .ToListAsync();

        return Ok(new
        {
            totalProducts,
            totalCategories,
            totalCustomers,
            totalOrders,
            placedOrders,
            cancelledOrders,
            totalStock,
            lowStockProducts,
            outOfStockProducts,
            totalSales,
            categorySummary
        });
    }
}