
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
        bool? isCompleted,
        string? search,
        string? sortBy,
        bool descending,
        int page,
        int pageSize)
    {
        _logger.LogInformation(
            "Fetching tasks. Page: {Page}, PageSize: {PageSize}",
            page,
            pageSize
        );

        IQueryable<TaskItem> query = _context.Tasks;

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
            "Retrieved {TaskCount} tasks out of {TotalCount} matching tasks.",
            items.Count,
            totalCount
        );

        return (items, totalCount);
    }

    public async Task<TaskItem> GetTaskByIdAsync(int id)
{
    _logger.LogInformation(
        "Fetching task with ID {TaskId}.",
        id
    );

    var task = await _context.Tasks
        .FirstOrDefaultAsync(task => task.Id == id);

    if (task == null)
    {
        throw new TaskNotFoundException(id);
    }

    return task;
}

    public async Task<TaskItem> CreateTaskAsync(TaskItem task)
    {
        _logger.LogInformation(
            "Creating task with title {TaskTitle}.",
            task.Title
        );

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Task created successfully with ID {TaskId}.",
            task.Id
        );

        return task;
    }

    public async Task<TaskItem?> UpdateTaskAsync(
        int id,
        TaskItem updatedTask)
    {
        _logger.LogInformation("Updating task with ID {TaskId}.", id);

        var existingTask = await _context.Tasks
            .FirstOrDefaultAsync(task => task.Id == id);

        if (existingTask == null)
        {
            _logger.LogWarning(
                "Task with ID {TaskId} was not found for update.",
                id
            );

            return null;
        }

        existingTask.Title = updatedTask.Title;
        existingTask.Description = updatedTask.Description;
        existingTask.IsCompleted = updatedTask.IsCompleted;

        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Task with ID {TaskId} updated successfully.",
            id
        );

        return existingTask;
    }

    public async Task<bool> DeleteTaskAsync(int id)
    {
        _logger.LogInformation("Deleting task with ID {TaskId}.", id);

        var task = await _context.Tasks
            .FirstOrDefaultAsync(task => task.Id == id);

        if (task == null)
        {
            _logger.LogWarning(
                "Task with ID {TaskId} was not found for deletion.",
                id
            );

            return false;
        }

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();

        _logger.LogInformation(
            "Task with ID {TaskId} deleted successfully.",
            id
        );

        return true;
    }
}
