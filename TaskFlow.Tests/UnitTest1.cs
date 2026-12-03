
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using TaskFlow.Api.Data;
using TaskFlow.Api.Exceptions;
using TaskFlow.Api.Models;
using TaskFlow.Api.Services;

namespace TaskFlow.Tests;

public class TaskServiceTests
{
    [Fact]
    public async Task GetTaskByIdAsync_WhenTaskExists_ReturnsTask()
    {
        // Arrange
        var options = new DbContextOptionsBuilder<TaskFlowDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new TaskFlowDbContext(options);

        var expectedTask = new TaskItem
        {
            Title = "Learn C#",
            Description = "Build my first ASP.NET Core API",
            IsCompleted = false
        };

        context.Tasks.Add(expectedTask);
        await context.SaveChangesAsync();

        var logger = NullLogger<TaskService>.Instance;
        var taskService = new TaskService(context, logger);

        // Act
        var result = await taskService.GetTaskByIdAsync(expectedTask.Id);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(expectedTask.Id, result.Id);
        Assert.Equal("Learn C#", result.Title);
    }

    [Fact]
    public async Task GetTaskByIdAsync_WhenTaskDoesNotExist_ThrowsTaskNotFoundException()
    {
        // Arrange
        var options = new DbContextOptionsBuilder<TaskFlowDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        await using var context = new TaskFlowDbContext(options);

        var logger = NullLogger<TaskService>.Instance;
        var taskService = new TaskService(context, logger);

        // Act & Assert
        await Assert.ThrowsAsync<TaskNotFoundException>(
            () => taskService.GetTaskByIdAsync(9999)
        );
    }

[Fact]
public async Task CreateTaskAsync_WhenTaskIsValid_PersistsTaskAndReturnsIt()
{
    // Arrange
    var options = new DbContextOptionsBuilder<TaskFlowDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString())
        .Options;

    await using var context = new TaskFlowDbContext(options);

    var logger = NullLogger<TaskService>.Instance;
    var taskService = new TaskService(context, logger);

    var newTask = new TaskItem
    {
        Title = "Learn Unit Testing",
        Description = "Write my first meaningful unit tests",
        IsCompleted = false
    };

    // Act
    var result = await taskService.CreateTaskAsync(newTask);

    // Assert
    Assert.NotEqual(0, result.Id);
    Assert.Equal("Learn Unit Testing", result.Title);

    var persistedTask = await context.Tasks
        .FirstOrDefaultAsync(task => task.Id == result.Id);

    Assert.NotNull(persistedTask);
    Assert.Equal("Learn Unit Testing", persistedTask.Title);
    Assert.Equal("Write my first meaningful unit tests", persistedTask.Description);
}


[Fact]
public async Task UpdateTaskAsync_WhenTaskExists_UpdatesAndReturnsTask()
{
    // Arrange
    var options = new DbContextOptionsBuilder<TaskFlowDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString())
        .Options;

    await using var context = new TaskFlowDbContext(options);

    var existingTask = new TaskItem
    {
        Title = "Learn C#",
        Description = "Learn the fundamentals",
        IsCompleted = false
    };

    context.Tasks.Add(existingTask);
    await context.SaveChangesAsync();

    var logger = NullLogger<TaskService>.Instance;
    var taskService = new TaskService(context, logger);

    var updatedTask = new TaskItem
    {
        Title = "Master C#",
        Description = "Build production-ready applications",
        IsCompleted = true
    };

    // Act
    var result = await taskService.UpdateTaskAsync(
        existingTask.Id,
        updatedTask
    );

    // Assert
    Assert.NotNull(result);
    Assert.Equal("Master C#", result.Title);
    Assert.Equal("Build production-ready applications", result.Description);
    Assert.True(result.IsCompleted);

    var persistedTask = await context.Tasks
        .FirstOrDefaultAsync(task => task.Id == existingTask.Id);

    Assert.NotNull(persistedTask);
    Assert.Equal("Master C#", persistedTask.Title);
    Assert.Equal("Build production-ready applications", persistedTask.Description);
    Assert.True(persistedTask.IsCompleted);
}
[Fact]
public async Task UpdateTaskAsync_WhenTaskDoesNotExist_ReturnsNull()
{
    // Arrange
    var options = new DbContextOptionsBuilder<TaskFlowDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString())
        .Options;

    await using var context = new TaskFlowDbContext(options);

    var logger = NullLogger<TaskService>.Instance;
    var taskService = new TaskService(context, logger);

    var updatedTask = new TaskItem
    {
        Title = "Updated title",
        Description = "Updated description",
        IsCompleted = true
    };

    // Act
    var result = await taskService.UpdateTaskAsync(9999, updatedTask);

    // Assert
    Assert.Null(result);
}
[Fact]
public async Task DeleteTaskAsync_WhenTaskExists_DeletesTaskAndReturnsTrue()
{
    // Arrange
    var options = new DbContextOptionsBuilder<TaskFlowDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString())
        .Options;

    await using var context = new TaskFlowDbContext(options);

    var existingTask = new TaskItem
    {
        Title = "Learn Unit Testing",
        Description = "Test permanent deletion",
        IsCompleted = false
    };

    context.Tasks.Add(existingTask);
    await context.SaveChangesAsync();

    var logger = NullLogger<TaskService>.Instance;
    var taskService = new TaskService(context, logger);

    // Act
    var result = await taskService.DeleteTaskAsync(existingTask.Id);

    // Assert
    Assert.True(result);

    var deletedTask = await context.Tasks
        .FirstOrDefaultAsync(task => task.Id == existingTask.Id);

    Assert.Null(deletedTask);
}
[Fact]
public async Task DeleteTaskAsync_WhenTaskDoesNotExist_ReturnsFalse()
{
    // Arrange
    var options = new DbContextOptionsBuilder<TaskFlowDbContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString())
        .Options;

    await using var context = new TaskFlowDbContext(options);

    var logger = NullLogger<TaskService>.Instance;
    var taskService = new TaskService(context, logger);

    // Act
    var result = await taskService.DeleteTaskAsync(9999);

    // Assert
    Assert.False(result);
}

}
