using System.ComponentModel.DataAnnotations;
namespace FLYRA.DTOs.Payment;
public class PaymentCreateDto
{
    [Range(1, int.MaxValue)] public int BookingID { get; set; }
    [Range(typeof(decimal), "0.01", "1000000000")] public decimal Amount { get; set; }
    [Required, MaxLength(40)] public string PaymentMethod { get; set; } = string.Empty;
    [MaxLength(150)] public string? TransactionReference { get; set; }
}
public class PaymentStatusUpdateDto
{
    [Required] public string PaymentStatus { get; set; } = string.Empty;
}
public class PaymentResponseDto
{
    public int PaymentID { get; set; } public int BookingID { get; set; }
    public string BookingReference { get; set; } = string.Empty; public decimal Amount { get; set; }
    public string PaymentMethod { get; set; } = string.Empty; public string PaymentStatus { get; set; } = string.Empty;
    public string? TransactionReference { get; set; } public DateTime CreatedAt { get; set; } public DateTime? PaidAt { get; set; }
}
