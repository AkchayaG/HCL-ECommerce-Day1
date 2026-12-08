using ECommerce.API.Data;
using ECommerce.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Services;

public class CatalogService(AppDbContext db) : ICatalogService
{
    public Task<List<ProductResponse>> GetProductsAsync(CancellationToken cancellationToken = default) =>
        db.Products.AsNoTracking().OrderBy(p => p.Id)
          .Select(p => new ProductResponse(p.Id, p.Name, p.Price, p.Stock, p.CategoryId, p.Category.Name))
          .ToListAsync(cancellationToken);

    public Task<List<CategoryResponse>> GetCategoriesAsync(CancellationToken cancellationToken = default) =>
        db.Categories.AsNoTracking().OrderBy(c => c.Id)
          .Select(c => new CategoryResponse(c.Id, c.Name)).ToListAsync(cancellationToken);
}
