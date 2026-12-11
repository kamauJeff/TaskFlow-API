
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using TaskFlow.Api.DTOs.Auth;
using TaskFlow.Api.Interfaces;

namespace TaskFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;

    public AuthController(
        IAuthService authService,
        IConfiguration configuration,
        IWebHostEnvironment environment)
    {
        _authService = authService;
        _configuration = configuration;
        _environment = environment;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto request)
    {
        var result = await _authService.RegisterAsync(request);

        if (!result.Succeeded)
        {
            var errors = result.Errors.Select(error => error.Description);

            return BadRequest(new
            {
                message = "Registration failed.",
                errors
            });
        }

        return Ok(new
        {
            message = "Registration successful."
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto request)
    {
        var response = await _authService.LoginAsync(request);

        if (response is null)
        {
            return Unauthorized(new
            {
                message = "Invalid email or password."
            });
        }

        return Ok(response);
    }

    [HttpPost("development-reset-password")]
    public async Task<IActionResult> DevelopmentResetPassword(
        DevelopmentPasswordResetDto request)
    {
        if (!_environment.IsDevelopment())
        {
            return NotFound();
        }

        var expectedKey = _configuration["Development:PasswordResetKey"];

        if (string.IsNullOrWhiteSpace(expectedKey) ||
            string.IsNullOrWhiteSpace(request.ResetKey))
        {
            return Unauthorized();
        }

        var expectedBytes = Encoding.UTF8.GetBytes(expectedKey);
        var suppliedBytes = Encoding.UTF8.GetBytes(request.ResetKey);

        if (!CryptographicOperations.FixedTimeEquals(
                expectedBytes,
                suppliedBytes))
        {
            return Unauthorized();
        }

        if (string.IsNullOrWhiteSpace(request.Email) ||
            string.IsNullOrWhiteSpace(request.NewPassword))
        {
            return BadRequest(new
            {
                message = "Email and new password are required."
            });
        }

        var result = await _authService.ResetPasswordAsync(
            request.Email,
            request.NewPassword
        );

        if (result is null)
        {
            return NotFound(new
            {
                message = "Account not found."
            });
        }

        if (!result.Succeeded)
        {
            return BadRequest(new
            {
                message = "Password reset failed.",
                errors = result.Errors.Select(error => error.Description)
            });
        }

        return Ok(new
        {
            message = "Password reset successful."
        });
    }
}
