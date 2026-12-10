namespace ECommerce.API.Services;

public static class OrderRules
{
    public static decimal CalculateTotal(
        decimal price, int quantity)
    {
        return price * quantity;
    }

    public static bool HasStock(int stock, int quantity)
    {
        return quantity > 0 && quantity <= stock;
    }

    public static bool CanCancel(string status)
    {
        return status == "Placed";
    }
}