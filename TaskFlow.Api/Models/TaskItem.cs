


namespace TaskFlow.Api.Models;

public class TaskItem
{
    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public bool IsCompleted { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Foreign key
    public string UserId { get; set; } = string.Empty;

    // Navigation property
    public ApplicationUser User { get; set; } = null!;
}
