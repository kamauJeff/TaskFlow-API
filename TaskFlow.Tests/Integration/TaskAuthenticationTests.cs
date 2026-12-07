
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using TaskFlow.Api.DTOs.Auth;
using TaskFlow.Tests.Infrastructure;

namespace TaskFlow.Tests.Integration;

public class TaskAuthenticationTests
    : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public TaskAuthenticationTests(
        CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetTasks_WithoutToken_ReturnsUnauthorized()
    {
        // Act
        var response = await _client.GetAsync("/api/tasks");

        // Assert
        Assert.Equal(
            HttpStatusCode.Unauthorized,
            response.StatusCode
        );
    }

    [Fact]
    public async Task RegisterAndLogin_WithValidCredentials_AllowsAccessToTasks()
    {
        // Arrange
        var email = $"test-{Guid.NewGuid():N}@example.com";
        var password = "TestPassword123!";

        // Act: Register
        var registerResponse = await _client.PostAsJsonAsync(
            "/api/auth/register",
            new
            {
                Email = email,
                Password = password,
                ConfirmPassword = password
            }
        );

        // Assert: Registration
        Assert.True(
            registerResponse.IsSuccessStatusCode,
            $"Registration failed: {await registerResponse.Content.ReadAsStringAsync()}"
        );

        // Act: Login
        var loginResponse = await _client.PostAsJsonAsync(
            "/api/auth/login",
            new
            {
                Email = email,
                Password = password
            }
        );

        // Assert: Login
        Assert.Equal(
            HttpStatusCode.OK,
            loginResponse.StatusCode
        );

        var authResponse =
            await loginResponse.Content.ReadFromJsonAsync<AuthResponseDto>();

        Assert.NotNull(authResponse);
        Assert.False(string.IsNullOrWhiteSpace(authResponse.Token));

        // Act: Access protected endpoint using JWT
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue(
                "Bearer",
                authResponse.Token
            );

        var tasksResponse = await _client.GetAsync("/api/tasks");

        // Assert: Authenticated access
        Assert.Equal(
            HttpStatusCode.OK,
            tasksResponse.StatusCode
        );
    }
}
