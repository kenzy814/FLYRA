
namespace FLYRA.Models
{
    public class ActivityLog
    {
        public int ActivityLogID { get; set; }

        public int? EmployeeID { get; set; }

        public int? CustomerID { get; set; }

        public string Action { get; set; } = string.Empty;

        public string EntityName { get; set; } = string.Empty;

        public int EntityID { get; set; }

        public DateTime CreatedAt { get; set; }

        // Navigation Properties
        public Employee? Employee { get; set; }

        public Customer? Customer { get; set; }
    }
}
