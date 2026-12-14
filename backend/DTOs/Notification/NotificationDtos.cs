using System.ComponentModel.DataAnnotations;
namespace FLYRA.DTOs.Notification;
public class NotificationCreateDto
{
    public int? CustomerID { get; set; } public int? EmployeeID { get; set; }
    [Required, MaxLength(150)] public string Title { get; set; } = string.Empty;
    [Required, MaxLength(1000)] public string Message { get; set; } = string.Empty;
    [MaxLength(30)] public string Channel { get; set; } = "InApp";
}
public class NotificationResponseDto
{
    public int NotificationID { get; set; } public int? CustomerID { get; set; } public int? EmployeeID { get; set; }
    public string Title { get; set; } = string.Empty; public string Message { get; set; } = string.Empty;
    public string Channel { get; set; } = string.Empty; public string DeliveryStatus { get; set; } = string.Empty;
    public bool IsRead { get; set; } public DateTime CreatedAt { get; set; }
}
