using System.Data;
using ECommerce.API.Data;
using ECommerce.API.Models;
using Microsoft.EntityFrameworkCore;

namespace ECommerce.API.Services;

public class InventoryService(AppDbContext db)
{
    public async Task<string> AdjustStock(
        int productId,
        int quantity,
        string reason)
    {
        await using var transaction =
            await db.Database.BeginTransactionAsync(
                IsolationLevel.Serializable);

        var product = await db.Products
            .FindAsync(productId);

        if (product == null)
            return "NotFound";

        if (!InventoryRules.CanAdjust(
            product.Stock, quantity))
        {
            return "InvalidStock";
        }

        int previousStock = product.Stock;

        product.Stock += quantity;

        db.Inventories.Add(new Inventory
        {
            ProductId = product.Id,

            PreviousStock = previousStock,

            QuantityChanged = quantity,

            CurrentStock = product.Stock,

            Reason = reason.Trim(),

            UpdatedAt = DateTime.UtcNow
        });

        await db.SaveChangesAsync();

        await transaction.CommitAsync();

        return "Success";
    }
}