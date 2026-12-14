
namespace FLYRA.Models
{
    public class Notification
    {
        public int NotificationID { get; set; }

        public int? CustomerID { get; set; }

        public int? EmployeeID { get; set; }

        public string Title { get; set; } = string.Empty;

        public string Message { get; set; } = string.Empty;

        public string Channel { get; set; } = string.Empty;

        public string DeliveryStatus { get; set; } = string.Empty;

        public bool IsRead { get; set; }

        public DateTime CreatedAt { get; set; }

        // Navigation Properties
        public Customer? Customer { get; set; }

        public Employee? Employee { get; set; }
    }
}
