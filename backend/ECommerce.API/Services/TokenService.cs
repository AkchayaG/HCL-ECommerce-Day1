using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using ECommerce.API.Models;
using Microsoft.IdentityModel.Tokens;

namespace ECommerce.API.Services;

public class TokenService(IConfiguration configuration)
{
    public string GenerateToken(AppUser user)
    {
        var key = new SymmetricSecurityKey(
            Convert.FromBase64String(
                configuration["Jwt:Key"]!));

        var claims = new[]
        {
            new Claim("sub", user.Id.ToString()),
            new Claim("name", user.Name),
            new Claim("role", user.Role),
            new Claim("jti", Guid.NewGuid().ToString())
        };

        var credentials = new SigningCredentials(
            key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: "ShopBaseAPI",
            audience: "ShopBaseAngular",
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(30),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler()
            .WriteToken(token);
    }
}