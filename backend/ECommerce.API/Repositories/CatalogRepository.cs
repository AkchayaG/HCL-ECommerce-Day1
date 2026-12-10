using ECommerce.API.Data;
using ECommerce.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Repositories;

public class CatalogRepository(AppDbContext db)
    : ICatalogRepository
{
    public Task<Category?> FindCategory(
        int id, CancellationToken ct)
    {
        return db.Categories.SingleOrDefaultAsync(
            c => c.Id == id, ct);
    }

    public Task<Product?> FindProduct(
        int id, CancellationToken ct)
    {
        return db.Products
            .Include(p => p.Category)
            .SingleOrDefaultAsync(p => p.Id == id, ct);
    }

    public Task<bool> CategoryNameExists(
        string name, int exceptId, CancellationToken ct)
    {
        return db.Categories.AnyAsync(
            c => c.Id != exceptId &&
            c.Name.ToUpper() == name.ToUpper(), ct);
    }

    public Task<bool> CategoryHasProducts(
        int id, CancellationToken ct)
    {
        return db.Products.AnyAsync(
            p => p.CategoryId == id, ct);
    }

    public void Add(Category entity)
    {
        db.Categories.Add(entity);
    }

    public void Add(Product entity)
    {
        db.Products.Add(entity);
    }

    public void Remove(Category entity)
    {
        db.Categories.Remove(entity);
    }

    public void Remove(Product entity)
    {
        db.Products.Remove(entity);
    }

    public async Task Save(CancellationToken ct)
    {
        await db.SaveChangesAsync(ct);
    }
}