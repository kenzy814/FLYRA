using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using FLYRA.DTOs.Auth;
using FLYRA.Services.Interfaces;
using Microsoft.IdentityModel.Tokens;
namespace FLYRA.Services;
public class TokenService : ITokenService
{
    private readonly IConfiguration _configuration;
    public TokenService(IConfiguration configuration) => _configuration = configuration;
    public AuthResponseDto CreateToken(int userId, string email, string fullName, string userType, string role, IEnumerable<string>? permissions = null)
    {
        var expiry = DateTime.UtcNow.AddMinutes(_configuration.GetValue<int>("Jwt:ExpiryMinutes", 60));
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, userId.ToString()), new(ClaimTypes.Email, email),
            new(ClaimTypes.Name, fullName), new(ClaimTypes.Role, role), new("user_type", userType)
        };
        if (permissions != null)
            claims.AddRange(permissions.Distinct().Select(permission => new Claim("permission", permission)));
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(_configuration["Jwt:Issuer"], _configuration["Jwt:Audience"], claims,
            expires: expiry, signingCredentials: credentials);
        return new AuthResponseDto { Token = new JwtSecurityTokenHandler().WriteToken(token), ExpiresAt = expiry,
            UserType = userType, UserId = userId, FullName = fullName, Email = email, Role = role };
    }
}
