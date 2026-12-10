namespace ECommerce.API.Models;

public class Payment
{
    public int Id { get; set; }

    public int OrderId { get; set; }

    public ShopOrder Order { get; set; } = null!;

    public decimal Amount { get; set; }

    public string Method { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;
}