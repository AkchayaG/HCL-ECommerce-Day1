using ECommerce.API.Models;

namespace ECommerce.API.Repositories;

public interface ICatalogRepository
{
    Task<Category?> FindCategory(int id, CancellationToken ct);

    Task<Product?> FindProduct(int id, CancellationToken ct);

    Task<bool> CategoryNameExists(
        string name, int exceptId, CancellationToken ct);

    Task<bool> CategoryHasProducts(
        int id, CancellationToken ct);

    void Add(Category entity);

    void Add(Product entity);

    void Remove(Category entity);

    void Remove(Product entity);

    Task Save(CancellationToken ct);
}