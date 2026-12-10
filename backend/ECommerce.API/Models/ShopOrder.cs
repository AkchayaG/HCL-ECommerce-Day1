namespace ECommerce.API.Models;

public class ShopOrder
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public AppUser User { get; set; } = null!;

    public DateTime OrderDate { get; set; } = DateTime.UtcNow;

    public string Address { get; set; } = string.Empty;

    public string Phone { get; set; } = string.Empty;

    public string Notes { get; set; } = string.Empty;

    public decimal TotalAmount { get; set; }

    public string Status { get; set; } = "Placed";

    public ICollection<OrderItem> Items { get; set; }
        = new List<OrderItem>();

    public Payment Payment { get; set; } = null!;
}