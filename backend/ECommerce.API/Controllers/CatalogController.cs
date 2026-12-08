using ECommerce.API.DTOs;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api")]
public class CatalogController(ICatalogService catalog) : ControllerBase
{
    [HttpGet("products")]
    public async Task<ActionResult<List<ProductResponse>>> Products(CancellationToken ct) =>
        Ok(await catalog.GetProductsAsync(ct));

    [HttpGet("categories")]
    public async Task<ActionResult<List<CategoryResponse>>> Categories(CancellationToken ct) =>
        Ok(await catalog.GetCategoriesAsync(ct));
}
