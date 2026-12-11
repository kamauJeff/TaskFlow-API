
using Microsoft.AspNetCore.Identity;
using TaskFlow.Api.DTOs.Auth;

namespace TaskFlow.Api.Interfaces;

public interface IAuthService
{
    Task<IdentityResult> RegisterAsync(RegisterDto request);

    Task<AuthResponseDto?> LoginAsync(LoginDto request);

    Task<IdentityResult?> ResetPasswordAsync(
        string email,
        string newPassword
    );
}
