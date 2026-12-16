
namespace TaskFlow.Api.DTOs;

public class TaskListResponseDto
{
    public List<TaskResponseDto> Items { get; set; } = [];

    public int Page { get; set; }

    public int PageSize { get; set; }

    public int TotalCount { get; set; }

    public int TotalPages { get; set; }
}
