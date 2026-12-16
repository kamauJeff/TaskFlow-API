
using TaskFlow.Api.Models;

namespace TaskFlow.Api.Interfaces;

public interface ITaskService
{
    Task<(List<TaskItem> Items, int TotalCount)> GetAllTasksAsync(
        string userId,
        bool? isCompleted,
        string? search,
        string? sortBy,
        bool descending,
        int page,
        int pageSize
    );

    Task<TaskItem> GetTaskByIdAsync(int id, string userId);

    Task<TaskItem> CreateTaskAsync(TaskItem task, string userId);

    Task<TaskItem?> UpdateTaskAsync(
        int id,
        TaskItem updatedTask,
        string userId
    );

    Task<bool> DeleteTaskAsync(int id, string userId);
}
