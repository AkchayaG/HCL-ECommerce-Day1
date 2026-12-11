namespace ECommerce.API.Models;

public class Inventory
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public Product Product { get; set; } = null!;

    public int PreviousStock { get; set; }

    public int QuantityChanged { get; set; }

    public int CurrentStock { get; set; }

    public string Reason { get; set; } = string.Empty;

    public DateTime UpdatedAt { get; set; }
        = DateTime.UtcNow;
}