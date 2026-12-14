
namespace FLYRA.Models
{
    public class Employee
    {
        public int EmployeeID { get; set; }

        public string Email { get; set; } = string.Empty;

        public int RoleID { get; set; }

        public string FullName { get; set; } = string.Empty;

        public string PasswordHash { get; set; } = string.Empty;

        public string PhoneNumber { get; set; } = string.Empty;

        public string AccountStatus { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        // Navigation Property
        public Role Role { get; set; } = null!;

        public ICollection<Notification> Notifications { get; set; }
             = new List<Notification>();

        public ICollection<ActivityLog> ActivityLogs { get; set; }
             = new List<ActivityLog>();
    }
}
