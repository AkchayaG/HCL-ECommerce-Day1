using ECommerce.API.DTOs;

namespace ECommerce.API.Services;

public interface ICatalogService
{
    Task<List<ProductResponse>> GetProductsAsync(CancellationToken cancellationToken = default);
    Task<List<CategoryResponse>> GetCategoriesAsync(CancellationToken cancellationToken = default);
}
