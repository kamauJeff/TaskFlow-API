
using Microsoft.EntityFrameworkCore;
using TaskFlow.Api.Data;
using TaskFlow.Api.Interfaces;
using TaskFlow.Api.Models;
using TaskFlow.Api.Exceptions;

namespace TaskFlow.Api.Services;

public class TaskService : ITaskService
{
    private readonly TaskFlowDbContext _context;
    private readonly ILogger<TaskService> _logger;

    public TaskService(
        TaskFlowDbContext context,
        ILogger<TaskService> logger)
    {
        _context = context;
        _logger = logger;
    }

    public async Task<(List<TaskItem> Items, int TotalCount)> GetAllTasksAsync(
        string userId,
        bool? isCompleted,
        string? search,
        string? sortBy,
        bool descending,
        int page,
        int pageSize)
    {
        _logger.LogInformation(
            "Fetching tasks for user {UserId}. Page: {Page}, PageSize: {PageSize}",
            userId,
            page,
            pageSize
        );

        // Always restrict the initial query to the authenticated user.
        IQueryable<TaskItem> query = _context.Tasks
            .Where(task => task.UserId == userId);

        if (isCompleted.HasValue)
        {
            query = query.Where(task =>
                task.IsCompleted == isCompleted.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchTerm = $"%{search.Trim()}%";

            query = query.Where(task =>
                EF.Functions.ILike(task.Title, searchTerm) ||
                EF.Functions.ILike(task.Description, searchTerm));
        }

        var totalCount = await query.CountAsync();

        query = sortBy?.ToLower() switch
        {
            "title" => descending
                ? query.OrderByDescending(task => task.Title)
                : query.OrderBy(task => task.Title),

            "createdat" => descending
                ? query.OrderByDescending(task => task.CreatedAt)
                : query.OrderBy(task => task.CreatedAt),

            _ => query.OrderByDescending(task => task.CreatedAt)
        };

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        _logger.LogInformation(
            "Retrieved {TaskCount} tasks out of {TotalCount} matching tasks for user {UserId}.",
            items.Count,
            totalCount,
            userId
        );

        return (items, totalCount);
    }

    public async Task<TaskItem> GetTaskByIdAsync(int id, string userId)
    {
        _logger.LogInformation(
            "Fetching task {TaskId} for user {UserId}.",
            id,
            userId
        );

        var task = await _context.Tasks
            .FirstOrDefaultAsync(task =>
                task.Id == id && task.UserId == userId);

        if (task == null)
        {
            throw new TaskNotFoundException(id);
        }

        return task;
    }

    public async Task<TaskItem> CreateTaskAsync(
        TaskItem task,
        string userId)
    {
        _logger.LogInformation(
            "Creating task with title {TaskTitle} for user {UserId}.",
            task.Title,
            userId
        );

        // Ownership is assigned by the server, never trusted from the client.
        task.UserId = userId;

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Task {TaskId} created successfully for user {UserId}.",
            task.Id,
            userId
        );

        return task;
    }

    public async Task<TaskItem?> UpdateTaskAsync(
        int id,
        TaskItem updatedTask,
        string userId)
    {
        _logger.LogInformation(
            "Updating task {TaskId} for user {UserId}.",
            id,
            userId
        );

        var existingTask = await _context.Tasks
            .FirstOrDefaultAsync(task =>
                task.Id == id && task.UserId == userId);

        if (existingTask == null)
        {
            _logger.LogWarning(
                "Task {TaskId} was not found for update by user {UserId}.",
                id,
                userId
            );

            return null;
        }

        existingTask.Title = updatedTask.Title;
        existingTask.Description = updatedTask.Description;
        existingTask.IsCompleted = updatedTask.IsCompleted;

        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Task {TaskId} updated successfully by user {UserId}.",
            id,
            userId
        );

        return existingTask;
    }

    public async Task<bool> DeleteTaskAsync(int id, string userId)
    {
        _logger.LogInformation(
            "Deleting task {TaskId} for user {UserId}.",
            id,
            userId
        );

        var task = await _context.Tasks
            .FirstOrDefaultAsync(task =>
                task.Id == id && task.UserId == userId);

        if (task == null)
        {
            _logger.LogWarning(
                "Task {TaskId} was not found for deletion by user {UserId}.",
                id,
                userId
            );

            return false;
        }

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Task {TaskId} deleted successfully by user {UserId}.",
            id,
            userId
        );

        return true;
    }
}
