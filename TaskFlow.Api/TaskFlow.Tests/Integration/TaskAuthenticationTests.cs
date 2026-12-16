
using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using TaskFlow.Api.DTOs;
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

        // Register
        var registerResponse = await _client.PostAsJsonAsync(
            "/api/auth/register",
            new RegisterDto
            {
                Email = email,
                Password = password,
                ConfirmPassword = password
            }
        );

        Assert.True(
            registerResponse.IsSuccessStatusCode,
            $"Registration failed: {await registerResponse.Content.ReadAsStringAsync()}"
        );

        // Login
        var authResponse = await LoginAsync(email, password);

        // Access protected endpoint
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", authResponse.Token);

        var tasksResponse = await _client.GetAsync("/api/tasks");

        Assert.Equal(HttpStatusCode.OK, tasksResponse.StatusCode);
    }

    [Fact]
    public async Task UserCannotAccessAnotherUsersTasks()
    {
        // Arrange: Register two independent users
        var userAEmail = $"user-a-{Guid.NewGuid():N}@example.com";
        var userBEmail = $"user-b-{Guid.NewGuid():N}@example.com";
        var password = "TestPassword123!";

        await RegisterAsync(userAEmail, password);
        await RegisterAsync(userBEmail, password);

        // Login as User A
        var userAToken = await LoginAsync(userAEmail, password);

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", userAToken.Token);

        // User A creates a task
        var createResponse = await _client.PostAsJsonAsync(
            "/api/tasks",
            new CreateTaskDto
            {
                Title = "My private task",
                Description = "This task belongs to User A."
            }
        );

        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var createdTask =
            await createResponse.Content.ReadFromJsonAsync<TaskResponseDto>();

        Assert.NotNull(createdTask);

        var taskId = createdTask.Id;

        // Login as User B
        var userBToken = await LoginAsync(userBEmail, password);

        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", userBToken.Token);

        // Act: User B lists tasks
        var listResponse = await _client.GetAsync("/api/tasks");

        var taskList =
            await listResponse.Content.ReadFromJsonAsync<TaskListResponseDto>();

        // Assert: User B cannot see User A's task
        Assert.Equal(HttpStatusCode.OK, listResponse.StatusCode);
        Assert.NotNull(taskList);
        Assert.Empty(taskList.Items);
        Assert.Equal(0, taskList.TotalCount);

        // User B attempts to retrieve User A's task
        var getResponse = await _client.GetAsync($"/api/tasks/{taskId}");

        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);

        // User B attempts to update User A's task
        var updateResponse = await _client.PutAsJsonAsync(
            $"/api/tasks/{taskId}",
            new UpdateTaskDto
            {
                Title = "Unauthorized modification",
                Description = "User B should not change this.",
                IsCompleted = true
            }
        );

        Assert.Equal(HttpStatusCode.NotFound, updateResponse.StatusCode);

        // User B attempts to delete User A's task
        var deleteResponse = await _client.DeleteAsync(
            $"/api/tasks/{taskId}"
        );

        Assert.Equal(HttpStatusCode.NotFound, deleteResponse.StatusCode);

        // Verify User A's task still exists and remains unchanged
        _client.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", userAToken.Token);

        var ownerResponse = await _client.GetAsync(
            $"/api/tasks/{taskId}"
        );

        Assert.Equal(HttpStatusCode.OK, ownerResponse.StatusCode);

        var ownerTask =
            await ownerResponse.Content.ReadFromJsonAsync<TaskResponseDto>();

        Assert.NotNull(ownerTask);
        Assert.Equal("My private task", ownerTask.Title);
        Assert.False(ownerTask.IsCompleted);
    }

    private async Task RegisterAsync(string email, string password)
    {
        var response = await _client.PostAsJsonAsync(
            "/api/auth/register",
            new RegisterDto
            {
                Email = email,
                Password = password,
                ConfirmPassword = password
            }
        );

        Assert.True(
            response.IsSuccessStatusCode,
            $"Registration failed: {await response.Content.ReadAsStringAsync()}"
        );
    }

    private async Task<AuthResponseDto> LoginAsync(
        string email,
        string password)
    {
        var response = await _client.PostAsJsonAsync(
            "/api/auth/login",
            new LoginDto
            {
                Email = email,
                Password = password
            }
        );

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var authResponse =
            await response.Content.ReadFromJsonAsync<AuthResponseDto>();

        Assert.NotNull(authResponse);
        Assert.False(string.IsNullOrWhiteSpace(authResponse.Token));

        return authResponse;
    }

[Fact]
public async Task Login_WithIncorrectPassword_ReturnsUnauthorized()
{
    // Arrange
    var email = $"invalid-login-{Guid.NewGuid():N}@example.com";
    var correctPassword = "TestPassword123!";

    await RegisterAsync(email, correctPassword);

    // Act
    var response = await _client.PostAsJsonAsync(
        "/api/auth/login",
        new LoginDto
        {
            Email = email,
            Password = "WrongPassword123!"
        }
    );

    // Assert
    Assert.Equal(
        HttpStatusCode.Unauthorized,
        response.StatusCode
    );
}

[Fact]
public async Task Register_WithExistingEmail_ReturnsBadRequest()
{
    // Arrange
    var email = $"duplicate-{Guid.NewGuid():N}@example.com";
    var password = "TestPassword123!";

    await RegisterAsync(email, password);

    // Act
    var response = await _client.PostAsJsonAsync(
        "/api/auth/register",
        new RegisterDto
        {
            Email = email,
            Password = password,
            ConfirmPassword = password
        }
    );

    // Assert
    Assert.Equal(
        HttpStatusCode.BadRequest,
        response.StatusCode
    );
}

[Fact]
public async Task GetTasks_WithMalformedJwt_ReturnsUnauthorized()
{
    // Arrange
    _client.DefaultRequestHeaders.Authorization =
        new AuthenticationHeaderValue(
            "Bearer",
            "this-is-not-a-valid-jwt"
        );

    // Act
    var response = await _client.GetAsync("/api/tasks");

    // Assert
    Assert.Equal(
        HttpStatusCode.Unauthorized,
        response.StatusCode
    );
}

}
