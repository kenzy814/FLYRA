
namespace FLYRA.Models
{
    public class Role
    {
        public int RoleID { get; set; }

        public string RoleName { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        // Navigation Properties
        public ICollection<Employee> Employees { get; set; }
            = new List<Employee>();

        public ICollection<RolePermission> RolePermissions { get; set; }
            = new List<RolePermission>();
    }
}
