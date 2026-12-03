
using Microsoft.AspNetCore.Mvc;
using TaskFlow.Api.DTOs;
using TaskFlow.Api.Interfaces;
using TaskFlow.Api.Models;

namespace TaskFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;

    public TasksController(ITaskService taskService)
    {
        _taskService = taskService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllTasks(
        [FromQuery] bool? isCompleted,
        [FromQuery] string? search,
        [FromQuery] string? sortBy,
        [FromQuery] bool descending = false,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {          
        
        // Validate and normalize pagination parameters
        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        var result = await _taskService.GetAllTasksAsync(
            isCompleted,
            search,
            sortBy,
            descending,
            page,
            pageSize
        );

        var response = new TaskListResponseDto
        {
            Items = result.Items.Select(MapToResponseDto).ToList(),
            Page = page,
            PageSize = pageSize,
            TotalCount = result.TotalCount,
            TotalPages = (int)Math.Ceiling(
                result.TotalCount / (double)pageSize
            )
        };

        return Ok(response);
    }

    [HttpGet("{id}")]
    [HttpGet("{id:int}")]
public async Task<IActionResult> GetTaskById(int id)
{
    var task = await _taskService.GetTaskByIdAsync(id);

    return Ok(MapToResponseDto(task));
}

    [HttpPost]
    public async Task<IActionResult> CreateTask(
        [FromBody] CreateTaskDto request)
    {
        var task = new TaskItem
        {
            Title = request.Title,
            Description = request.Description,
            IsCompleted = false,
            CreatedAt = DateTime.UtcNow
        };

        var createdTask = await _taskService.CreateTaskAsync(task);
        var response = MapToResponseDto(createdTask);

        return CreatedAtAction(
            nameof(GetTaskById),
            new { id = response.Id },
            response
        );
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTask(
        int id,
        [FromBody] UpdateTaskDto request)
    {
        var updatedTask = new TaskItem
        {
            Title = request.Title,
            Description = request.Description,
            IsCompleted = request.IsCompleted
        };

        var task = await _taskService.UpdateTaskAsync(id, updatedTask);

        if (task == null)
        {
            return NotFound();
        }

        return Ok(MapToResponseDto(task));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var deleted = await _taskService.DeleteTaskAsync(id);

        if (!deleted)
        {
            return NotFound();
        }

        return NoContent();
    }

    private static TaskResponseDto MapToResponseDto(TaskItem task)
    {
        return new TaskResponseDto
        {
            Id = task.Id,
            Title = task.Title,
            Description = task.Description,
            IsCompleted = task.IsCompleted,
            CreatedAt = task.CreatedAt
        };
    }
}
