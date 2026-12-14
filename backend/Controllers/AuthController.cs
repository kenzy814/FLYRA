using FLYRA.DTOs.Auth; 
using FLYRA.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;
namespace FLYRA.Controllers;
[ApiController, Route("api/[controller]")]
public class AuthController : ControllerBase
{
 private readonly IAuthService _auth; public AuthController(IAuthService auth)=>_auth=auth;
 [HttpPost("customer/register")]
  public async Task<IActionResult> RegisterCustomer(CustomerRegisterDto dto)=>Ok(new{success=true,message="Registration completed.",data=await _auth.RegisterCustomerAsync(dto)});
 [HttpPost("customer/login")]
 public async Task<IActionResult> CustomerLogin(LoginDto dto)=>Ok(new{success=true,message="Login successful.",data=await _auth.CustomerLoginAsync(dto)});
 [HttpPost("employee/login")] 
  public async Task<IActionResult> EmployeeLogin(LoginDto dto)=>Ok(new{success=true,message="Login successful.",data=await _auth.EmployeeLoginAsync(dto)});
}
