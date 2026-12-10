using ECommerce.API.DTOs;
using ECommerce.API.Models;
using ECommerce.API.Repositories;

namespace ECommerce.API.Services;

public class CatalogManagementService(
    ICatalogRepository repository)
{
    // Get Category By ID
    public Task<Category?> GetCategory(
        int id, CancellationToken ct)
    {
        return repository.FindCategory(id, ct);
    }

    // Create Category
    public async Task<Category> CreateCategory(
        CategoryRequest request, CancellationToken ct)
    {
        var name = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Name is required.");

        if (await repository.CategoryNameExists(name, 0, ct))
            throw new InvalidOperationException(
                "Category already exists.");

        var category = new Category
        {
            Name = name
        };

        repository.Add(category);
        await repository.Save(ct);

        return category;
    }

    // Update Category
    public async Task<bool> UpdateCategory(
        int id, CategoryRequest request, CancellationToken ct)
    {
        var category = await repository.FindCategory(id, ct);

        if (category == null)
            return false;

        var name = request.Name.Trim();

        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Name is required.");

        if (await repository.CategoryNameExists(name, id, ct))
            throw new InvalidOperationException(
                "Category already exists.");

        category.Name = name;

        await repository.Save(ct);

        return true;
    }

    // Delete Category
    public async Task<bool> DeleteCategory(
        int id, CancellationToken ct)
    {
        var category = await repository.FindCategory(id, ct);

        if (category == null)
            return false;

        if (await repository.CategoryHasProducts(id, ct))
            throw new InvalidOperationException(
                "Cannot delete category containing products.");

        repository.Remove(category);
        await repository.Save(ct);

        return true;
    }

    // Get Product By ID
    public Task<Product?> GetProduct(
        int id, CancellationToken ct)
    {
        return repository.FindProduct(id, ct);
    }

    // Product Validation
    private async Task ValidateProduct(
        ProductRequest request, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            throw new ArgumentException("Name is required.");

        if (request.Price < 0 || request.Stock < 0)
            throw new ArgumentException(
                "Invalid price or stock.");

        if (await repository.FindCategory(
                request.CategoryId, ct) == null)
            throw new ArgumentException(
                "Invalid category.");
    }

    // Create Product
    public async Task<Product> CreateProduct(
        ProductRequest request, CancellationToken ct)
    {
        await ValidateProduct(request, ct);

        var product = new Product
        {
            Name = request.Name.Trim(),
            Price = request.Price,
            Stock = request.Stock,
            CategoryId = request.CategoryId
        };

        repository.Add(product);
        await repository.Save(ct);

        return product;
    }

    // Update Product
    public async Task<bool> UpdateProduct(
        int id, ProductRequest request, CancellationToken ct)
    {
        var product = await repository.FindProduct(id, ct);

        if (product == null)
            return false;

        await ValidateProduct(request, ct);

        product.Name = request.Name.Trim();
        product.Price = request.Price;
        product.Stock = request.Stock;
        product.CategoryId = request.CategoryId;

        await repository.Save(ct);

        return true;
    }

    // Delete Product
    public async Task<bool> DeleteProduct(
        int id, CancellationToken ct)
    {
        var product = await repository.FindProduct(id, ct);

        if (product == null)
            return false;

        repository.Remove(product);
        await repository.Save(ct);

        return true;
    }
}