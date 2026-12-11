namespace ECommerce.API.Services;

public static class InventoryRules
{
    public const int LowStockLimit = 5;

    public static bool CanAdjust(int stock, int quantity)
    {
        long newStock = (long)stock + quantity;

        return quantity != 0 &&
               newStock >= 0 &&
               newStock <= int.MaxValue;
    }

    public static string GetStatus(int stock)
    {
        if (stock == 0)
            return "Out of Stock";

        if (stock <= LowStockLimit)
            return "Low Stock";

        return "In Stock";
    }
}