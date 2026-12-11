using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs;

public class StockAdjustmentRequest
{
    [Range(-1000000, 1000000)]
    public int Quantity { get; set; }

    [Required]
    [StringLength(200)]
    public string Reason { get; set; } = string.Empty;
}