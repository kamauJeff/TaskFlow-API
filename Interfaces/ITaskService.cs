
using TaskFlow.Api.Models;

namespace TaskFlow.Api.Interfaces;

public interface ITaskService
{
    Task<(List<TaskItem> Items, int TotalCount)> GetAllTasksAsync(
        bool? isCompleted,
        string? search,
        string? sortBy,
        bool descending,
        int page,
        int pageSize
    );

Task<TaskItem> GetTaskByIdAsync(int id);
    Task<TaskItem> CreateTaskAsync(TaskItem task);

    Task<TaskItem?> UpdateTaskAsync(int id, TaskItem updatedTask);

    Task<bool> DeleteTaskAsync(int id);
}
