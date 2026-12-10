using ECommerce.API.DTOs;
using ECommerce.API.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.Data.SqlClient;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api")]
[Authorize(Roles = "Admin")]

public class CatalogManagementController(
    CatalogManagementService service) : ControllerBase
{
    // CATEGORY CRUD

    [HttpGet("categories/{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetCategory(
        int id, CancellationToken ct)
    {
        var category = await service.GetCategory(id, ct);

        if (category == null)
            return NotFound();

        return Ok(new
        {
            category.Id,
            category.Name
        });
    }

    [HttpPost("categories")]
    public async Task<IActionResult> CreateCategory(
        CategoryRequest request, CancellationToken ct)
    {
        try
        {
            var category = await service.CreateCategory(
                request, ct);

            return CreatedAtAction(
                nameof(GetCategory),
                new { id = category.Id },
                new { category.Id, category.Name });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("categories/{id:int}")]
    public async Task<IActionResult> UpdateCategory(
        int id, CategoryRequest request, CancellationToken ct)
    {
        try
        {
            if (!await service.UpdateCategory(id, request, ct))
                return NotFound();

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpDelete("categories/{id:int}")]
    public async Task<IActionResult> DeleteCategory(
        int id, CancellationToken ct)
    {
        try
        {
            if (!await service.DeleteCategory(id, ct))
                return NotFound();

            return NoContent();
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    // PRODUCT CRUD

    [HttpGet("products/{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetProduct(
        int id, CancellationToken ct)
    {
        var product = await service.GetProduct(id, ct);

        if (product == null)
            return NotFound();

        return Ok(new
        {
            product.Id,
            product.Name,
            product.Price,
            product.Stock,
            product.CategoryId,
            CategoryName = product.Category?.Name
        });
    }

    [HttpPost("products")]
    public async Task<IActionResult> CreateProduct(
        ProductRequest request, CancellationToken ct)
    {
        try
        {
            var product = await service.CreateProduct(
                request, ct);

            return CreatedAtAction(
                nameof(GetProduct),
                new { id = product.Id },
                new
                {
                    product.Id,
                    product.Name,
                    product.Price,
                    product.Stock,
                    product.CategoryId
                });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpPut("products/{id:int}")]
    public async Task<IActionResult> UpdateProduct(
        int id, ProductRequest request, CancellationToken ct)
    {
        try
        {
            if (!await service.UpdateProduct(id, request, ct))
                return NotFound();

            return NoContent();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

[HttpDelete("products/{id:int}")]
public async Task<IActionResult> DeleteProduct(
    int id, CancellationToken ct)
{
    try
    {
        if (!await service.DeleteProduct(id, ct))
            return NotFound();

        return NoContent();
    }
    catch (DbUpdateException ex)
        when (ex.InnerException is SqlException sql &&
              sql.Number == 547)
    {
        return Conflict(new
        {
            message = "Product is referenced by an existing record."
        });
    }
}
}