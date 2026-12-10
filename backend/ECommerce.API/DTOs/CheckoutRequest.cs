using System.ComponentModel.DataAnnotations;

namespace ECommerce.API.DTOs;

public class CheckoutRequest
{
    [Required]
    [StringLength(500, MinimumLength = 10)]
    public string Address { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^[0-9]{10}$")]
    public string Phone { get; set; } = string.Empty;

    [Required]
    [RegularExpression("^(COD|SIMULATED_CARD)$")]
    public string PaymentMethod { get; set; } = "COD";

    public List<string> Notes { get; set; } = new();
}