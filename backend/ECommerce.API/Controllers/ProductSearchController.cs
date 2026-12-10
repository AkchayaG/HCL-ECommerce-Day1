using ECommerce.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/products/search")]
public class ProductSearchController(AppDbContext db)
    : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Search(
        string? search,
        int? categoryId,
        decimal? minPrice,
        decimal? maxPrice,
        string sort = "name",
        int page = 1,
        int pageSize = 5)
    {
        page = Math.Clamp(page, 1, 100000);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var query = db.Products.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(p =>
                p.Name.Contains(search.Trim()));
        }

        if (categoryId.HasValue)
            query = query.Where(p =>
                p.CategoryId == categoryId.Value);

        if (minPrice.HasValue)
            query = query.Where(p =>
                p.Price >= minPrice.Value);

        if (maxPrice.HasValue)
            query = query.Where(p =>
                p.Price <= maxPrice.Value);

        query = sort switch
        {
            "price-asc" => query.OrderBy(p => p.Price)
                .ThenBy(p => p.Id),

            "price-desc" => query.OrderByDescending(p => p.Price)
                .ThenBy(p => p.Id),

            _ => query.OrderBy(p => p.Name)
                .ThenBy(p => p.Id)
        };

        var totalRecords = await query.CountAsync();

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Price,
                p.Stock,
                p.CategoryId,
                CategoryName = p.Category.Name
            })
            .ToListAsync();

        return Ok(new
        {
            items,
            totalRecords,
            page,
            pageSize,
            totalPages = (int)Math.Ceiling(
                totalRecords / (double)pageSize)
        });
    }
}