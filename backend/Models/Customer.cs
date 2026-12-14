
namespace FLYRA.Models
{
    public class Customer
    {
        public int CustomerID { get; set; }

        public string Email { get; set; } = string.Empty;

        public string FullName { get; set; } = string.Empty;

        public string PasswordHash { get; set; } = string.Empty;

        public string PhoneNumber { get; set; } = string.Empty;

        public bool IsEmailVerified { get; set; }

        public string AccountStatus { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        // Navigation Property
        public ICollection<Passenger> Passengers { get; set; } = new List<Passenger>();

        public ICollection<Booking> Bookings { get; set; }
            = new List<Booking>();

        public ICollection<Notification> Notifications { get; set; }
            = new List<Notification>();

        public ICollection<ActivityLog> ActivityLogs { get; set; }
            = new List<ActivityLog>();   
    }
}
