
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using TaskFlow.Api.Data;
using TaskFlow.Api.Exceptions;
using TaskFlow.Api.Models;
using TaskFlow.Api.Services;

namespace TaskFlow.Tests;

public class TaskServiceTests
{
    private const string User1Id = "user-1";
    private const string User2Id = "user-2";

    private static TaskFlowDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<TaskFlowDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new TaskFlowDbContext(options);
    }

    private static async Task SeedUserAsync(
        TaskFlowDbContext context,
        string userId)
    {
        context.Users.Add(new ApplicationUser
        {
            Id = userId,
            UserName = $"{userId}@example.com",
            Email = $"{userId}@example.com"
        });

        await context.SaveChangesAsync();
    }

    private static async Task<TaskItem> SeedTaskAsync(
        TaskFlowDbContext context,
        string userId)
    {
        var task = new TaskItem
        {
            Title = "Learn C#",
            Description = "Build my first ASP.NET Core API",
            IsCompleted = false,
            UserId = userId
        };

        context.Tasks.Add(task);
        await context.SaveChangesAsync();

        return task;
    }

    private static TaskService CreateService(TaskFlowDbContext context)
    {
        return new TaskService(
            context,
            NullLogger<TaskService>.Instance
        );
    }

    [Fact]
    public async Task GetTaskByIdAsync_WhenTaskExists_ReturnsTask()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);
        var expectedTask = await SeedTaskAsync(context, User1Id);

        var taskService = CreateService(context);

        // Act
        var result = await taskService.GetTaskByIdAsync(
            expectedTask.Id,
            User1Id
        );

        // Assert
        Assert.NotNull(result);
        Assert.Equal(expectedTask.Id, result.Id);
        Assert.Equal("Learn C#", result.Title);
        Assert.Equal(User1Id, result.UserId);
    }

    [Fact]
    public async Task GetTaskByIdAsync_WhenTaskDoesNotExist_ThrowsTaskNotFoundException()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);

        var taskService = CreateService(context);

        await Assert.ThrowsAsync<TaskNotFoundException>(
            () => taskService.GetTaskByIdAsync(9999, User1Id)
        );
    }

    [Fact]
    public async Task GetTaskByIdAsync_WhenTaskBelongsToAnotherUser_ThrowsTaskNotFoundException()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);
        await SeedUserAsync(context, User2Id);

        var task = await SeedTaskAsync(context, User1Id);

        var taskService = CreateService(context);

        // User 2 attempts to access User 1's task.
        await Assert.ThrowsAsync<TaskNotFoundException>(
            () => taskService.GetTaskByIdAsync(task.Id, User2Id)
        );
    }

    [Fact]
    public async Task GetAllTasksAsync_ReturnsOnlyTasksBelongingToUser()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);
        await SeedUserAsync(context, User2Id);

        await SeedTaskAsync(context, User1Id);

        context.Tasks.Add(new TaskItem
        {
            Title = "Learn TypeScript",
            Description = "Build applications with TypeScript",
            UserId = User2Id
        });

        await context.SaveChangesAsync();

        var taskService = CreateService(context);

        // Act
        var result = await taskService.GetAllTasksAsync(
            User1Id,
            null,
            null,
            null,
            false,
            1,
            10
        );

        // Assert
        Assert.Single(result.Items);
        Assert.Equal(1, result.TotalCount);
        Assert.All(
            result.Items,
            task => Assert.Equal(User1Id, task.UserId)
        );
    }

    [Fact]
    public async Task CreateTaskAsync_WhenTaskIsValid_AssignsOwnerAndPersistsTask()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);

        var taskService = CreateService(context);

        var newTask = new TaskItem
        {
            Title = "Learn Unit Testing",
            Description = "Write meaningful unit tests",
            IsCompleted = false
        };

        // Act
        var result = await taskService.CreateTaskAsync(
            newTask,
            User1Id
        );

        // Assert
        Assert.NotEqual(0, result.Id);
        Assert.Equal("Learn Unit Testing", result.Title);
        Assert.Equal(User1Id, result.UserId);

        var persistedTask = await context.Tasks
            .FirstOrDefaultAsync(task => task.Id == result.Id);

        Assert.NotNull(persistedTask);
        Assert.Equal("Learn Unit Testing", persistedTask.Title);
        Assert.Equal("Write meaningful unit tests", persistedTask.Description);
        Assert.Equal(User1Id, persistedTask.UserId);
    }

    [Fact]
    public async Task UpdateTaskAsync_WhenTaskExists_UpdatesAndReturnsTask()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);
        var existingTask = await SeedTaskAsync(context, User1Id);

        var taskService = CreateService(context);

        var updatedTask = new TaskItem
        {
            Title = "Master C#",
            Description = "Build production-ready applications",
            IsCompleted = true
        };

        // Act
        var result = await taskService.UpdateTaskAsync(
            existingTask.Id,
            updatedTask,
            User1Id
        );

        // Assert
        Assert.NotNull(result);
        Assert.Equal("Master C#", result.Title);
        Assert.Equal("Build production-ready applications", result.Description);
        Assert.True(result.IsCompleted);
        Assert.Equal(User1Id, result.UserId);

        var persistedTask = await context.Tasks
            .FirstOrDefaultAsync(task => task.Id == existingTask.Id);

        Assert.NotNull(persistedTask);
        Assert.Equal("Master C#", persistedTask.Title);
        Assert.Equal("Build production-ready applications", persistedTask.Description);
        Assert.True(persistedTask.IsCompleted);
    }

    [Fact]
    public async Task UpdateTaskAsync_WhenTaskBelongsToAnotherUser_ReturnsNull()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);
        await SeedUserAsync(context, User2Id);

        var existingTask = await SeedTaskAsync(context, User1Id);

        var taskService = CreateService(context);

        var updatedTask = new TaskItem
        {
            Title = "Unauthorized update",
            Description = "This should not be saved",
            IsCompleted = true
        };

        // User 2 attempts to update User 1's task.
        var result = await taskService.UpdateTaskAsync(
            existingTask.Id,
            updatedTask,
            User2Id
        );

        Assert.Null(result);

        // Verify that the original task was not changed.
        var persistedTask = await context.Tasks
            .FirstAsync(task => task.Id == existingTask.Id);

        Assert.Equal("Learn C#", persistedTask.Title);
        Assert.False(persistedTask.IsCompleted);
        Assert.Equal(User1Id, persistedTask.UserId);
    }

    [Fact]
    public async Task UpdateTaskAsync_WhenTaskDoesNotExist_ReturnsNull()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);

        var taskService = CreateService(context);

        var updatedTask = new TaskItem
        {
            Title = "Updated title",
            Description = "Updated description",
            IsCompleted = true
        };

        var result = await taskService.UpdateTaskAsync(
            9999,
            updatedTask,
            User1Id
        );

        Assert.Null(result);
    }

    [Fact]
    public async Task DeleteTaskAsync_WhenTaskExists_DeletesTaskAndReturnsTrue()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);
        var existingTask = await SeedTaskAsync(context, User1Id);

        var taskService = CreateService(context);

        // Act
        var result = await taskService.DeleteTaskAsync(
            existingTask.Id,
            User1Id
        );

        // Assert
        Assert.True(result);

        var deletedTask = await context.Tasks
            .FirstOrDefaultAsync(task => task.Id == existingTask.Id);

        Assert.Null(deletedTask);
    }

    [Fact]
    public async Task DeleteTaskAsync_WhenTaskBelongsToAnotherUser_ReturnsFalse()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);
        await SeedUserAsync(context, User2Id);

        var existingTask = await SeedTaskAsync(context, User1Id);

        var taskService = CreateService(context);

        // User 2 attempts to delete User 1's task.
        var result = await taskService.DeleteTaskAsync(
            existingTask.Id,
            User2Id
        );

        Assert.False(result);

        // Verify that the task still exists.
        var persistedTask = await context.Tasks
            .FirstOrDefaultAsync(task => task.Id == existingTask.Id);

        Assert.NotNull(persistedTask);
        Assert.Equal(User1Id, persistedTask.UserId);
    }

    [Fact]
    public async Task DeleteTaskAsync_WhenTaskDoesNotExist_ReturnsFalse()
    {
        await using var context = CreateContext();

        await SeedUserAsync(context, User1Id);

        var taskService = CreateService(context);

        var result = await taskService.DeleteTaskAsync(
            9999,
            User1Id
        );

        Assert.False(result);
    }
}
