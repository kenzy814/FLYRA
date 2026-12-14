using FLYRA.DTOs.Auth;
using FLYRA.DTOs.Employee;
using FLYRA.DTOs.Role;
using FLYRA.DTOs.Permission;
using FLYRA.DTOs.Notification;
using FLYRA.DTOs.ActivityLog;
namespace FLYRA.Services.Interfaces;
public interface ITokenService { AuthResponseDto CreateToken(int userId, string email, string fullName, string userType, string role, IEnumerable<string>? permissions = null); }
public interface IAuthService { Task<AuthResponseDto> RegisterCustomerAsync(CustomerRegisterDto dto); Task<AuthResponseDto> CustomerLoginAsync(LoginDto dto); Task<AuthResponseDto> EmployeeLoginAsync(LoginDto dto); }
public interface IEmployeeService { Task<IEnumerable<EmployeeResponseDto>> GetAllAsync(); Task<EmployeeResponseDto> GetByIdAsync(int id); Task<EmployeeResponseDto> CreateAsync(EmployeeCreateDto dto); Task<EmployeeResponseDto> UpdateAsync(int id, EmployeeUpdateDto dto); Task DeleteAsync(int id); }
public interface IRoleService { Task<IEnumerable<RoleResponseDto>> GetAllAsync(); Task<RoleResponseDto> GetByIdAsync(int id); Task<RoleResponseDto> CreateAsync(RoleCreateDto dto); Task<RoleResponseDto> UpdateAsync(int id, RoleUpdateDto dto); Task AssignPermissionsAsync(int id, AssignPermissionsDto dto); Task DeleteAsync(int id); }
public interface IPermissionService { Task<IEnumerable<PermissionResponseDto>> GetAllAsync(); Task<PermissionResponseDto> CreateAsync(PermissionCreateDto dto); Task DeleteAsync(int id); }
public interface INotificationService { Task<IEnumerable<NotificationResponseDto>> GetForCustomerAsync(int customerId); Task<IEnumerable<NotificationResponseDto>> GetForEmployeeAsync(int employeeId); Task<NotificationResponseDto> CreateAsync(NotificationCreateDto dto); Task MarkReadAsync(int id, int userId, string userType); Task DeleteAsync(int id); }
public interface IActivityLogService { Task<IEnumerable<ActivityLogResponseDto>> GetAllAsync(); Task<ActivityLogResponseDto> CreateAsync(ActivityLogCreateDto dto); Task LogCustomerAsync(int customerId, string action, string entityName, int entityId); Task LogEmployeeAsync(int employeeId, string action, string entityName, int entityId); }

public interface IPaymentService { Task<IEnumerable<FLYRA.DTOs.Payment.PaymentResponseDto>> GetAllAsync(); Task<IEnumerable<FLYRA.DTOs.Payment.PaymentResponseDto>> GetForCustomerAsync(int customerId); Task<FLYRA.DTOs.Payment.PaymentResponseDto> CreateAsync(FLYRA.DTOs.Payment.PaymentCreateDto dto, int customerId); Task<FLYRA.DTOs.Payment.PaymentResponseDto> UpdateStatusAsync(int id, FLYRA.DTOs.Payment.PaymentStatusUpdateDto dto); }
