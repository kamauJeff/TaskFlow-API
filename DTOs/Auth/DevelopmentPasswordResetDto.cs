namespace TaskFlow.Api.DTOs.Auth;

public class DevelopmentPasswordResetDto
{
    public string Email { get; set; } = string.Empty;

    public string NewPassword { get; set; } = string.Empty;

    public string ResetKey { get; set; } = string.Empty;
}