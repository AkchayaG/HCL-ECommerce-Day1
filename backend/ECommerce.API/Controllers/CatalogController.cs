using ECommerce.API.DTOs;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api")]
[Authorize(Roles = "Admin")]
public class CatalogController(ICatalogService catalog) : ControllerBase
{
    [HttpGet("products")]
    [AllowAnonymous]
    public async Task<ActionResult<List<ProductResponse>>> Products(CancellationToken ct) =>
        Ok(await catalog.GetProductsAsync(ct));

    [HttpGet("categories")]
    [AllowAnonymous]
    public async Task<ActionResult<List<CategoryResponse>>> Categories(CancellationToken ct) =>
        Ok(await catalog.GetCategoriesAsync(ct));
}
