using FLYRA.DTOs.Auth;
using FLYRA.Models;
using FLYRA.Repositories.Interfaces;
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
namespace FLYRA.Services;
public class AuthService : IAuthService
{
    private readonly IGenericRepository<Customer> _customers; private readonly IGenericRepository<Employee> _employees;
    private readonly IPasswordHasher<Customer> _customerHasher; private readonly IPasswordHasher<Employee> _employeeHasher;
    private readonly ITokenService _tokens; private readonly IActivityLogService _logs;
    public AuthService(IGenericRepository<Customer> customers, IGenericRepository<Employee> employees,
        IPasswordHasher<Customer> customerHasher, IPasswordHasher<Employee> employeeHasher, ITokenService tokens, IActivityLogService logs)
    { _customers=customers; _employees=employees; _customerHasher=customerHasher; _employeeHasher=employeeHasher; _tokens=tokens; _logs=logs; }
    public async Task<AuthResponseDto> RegisterCustomerAsync(CustomerRegisterDto dto)
    {
        var email=dto.Email.Trim().ToLowerInvariant();
        if(await _customers.Query().AnyAsync(x=>x.Email.ToLower()==email)) throw new InvalidOperationException("Email already exists.");
        var customer=new Customer { Email=email, FullName=dto.FullName.Trim(), PhoneNumber=dto.PhoneNumber.Trim(), AccountStatus="Active", IsEmailVerified=false, CreatedAt=DateTime.UtcNow };
        customer.PasswordHash=_customerHasher.HashPassword(customer,dto.Password);
        await _customers.AddAsync(customer); await _customers.SaveChangesAsync();
        await _logs.LogCustomerAsync(customer.CustomerID,"Registered","Customer",customer.CustomerID);
        return _tokens.CreateToken(customer.CustomerID,customer.Email,customer.FullName,"Customer","Customer");
    }
    public async Task<AuthResponseDto> CustomerLoginAsync(LoginDto dto)
    {
        var email=dto.Email.Trim().ToLowerInvariant();
        var customer=await _customers.Query().FirstOrDefaultAsync(x=>x.Email.ToLower()==email);
        if(customer==null || customer.AccountStatus!="Active") throw new UnauthorizedAccessException("Invalid email or password.");
        var result=_customerHasher.VerifyHashedPassword(customer,customer.PasswordHash,dto.Password);
        if(result==PasswordVerificationResult.Failed) throw new UnauthorizedAccessException("Invalid email or password.");
        await _logs.LogCustomerAsync(customer.CustomerID,"Logged in","Customer",customer.CustomerID);
        return _tokens.CreateToken(customer.CustomerID,customer.Email,customer.FullName,"Customer","Customer");
    }
    public async Task<AuthResponseDto> EmployeeLoginAsync(LoginDto dto)
    {
        var email=dto.Email.Trim().ToLowerInvariant();
        var employee=await _employees.Query().Include(x=>x.Role).ThenInclude(r=>r.RolePermissions).ThenInclude(rp=>rp.Permission).FirstOrDefaultAsync(x=>x.Email.ToLower()==email);
        if(employee==null || employee.AccountStatus!="Active") throw new UnauthorizedAccessException("Invalid email or password.");
        var result=_employeeHasher.VerifyHashedPassword(employee,employee.PasswordHash,dto.Password);
        if(result==PasswordVerificationResult.Failed) throw new UnauthorizedAccessException("Invalid email or password.");
        await _logs.LogEmployeeAsync(employee.EmployeeID,"Logged in","Employee",employee.EmployeeID);
        return _tokens.CreateToken(employee.EmployeeID,employee.Email,employee.FullName,"Employee",employee.Role.RoleName,employee.Role.RolePermissions.Select(rp=>rp.Permission.PermissionCode));
    }
}
