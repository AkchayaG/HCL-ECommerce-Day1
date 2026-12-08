using ECommerce.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Controllers;

[ApiController]
[Route("api/status")]
public class StatusController(AppDbContext db, ILogger<StatusController> logger) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken ct)
    {
        var connected = false;
        try
        {
            connected = await db.Database.CanConnectAsync(ct);
            if (connected) await db.Products.AsNoTracking().AnyAsync(ct);
        }
        catch (Exception ex) when (!ct.IsCancellationRequested)
        {
            logger.LogWarning(ex, "Database or product table unavailable");
            connected = false;
        }
        return Ok(new { api = "Running", database = connected ? "Connected" : "Unavailable", connected });
    }
}
