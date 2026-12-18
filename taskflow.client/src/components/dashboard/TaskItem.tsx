
import type { FormEvent } from 'react';

import type { Task } from '../../types/task';

interface TaskItemProps {
  task: Task;
  isUpdating: boolean;
  isDeleting: boolean;
  isEditing: boolean;
  editTitle: string;
  editDescription: string;
  isSavingEdit: boolean;
  onToggle: (task: Task) => Promise<void>;
  onStartEditing: (task: Task) => void;
  onSaveEdit: (
    event: FormEvent<HTMLFormElement>,
    task: Task,
  ) => Promise<void>;
  onCancelEditing: () => void;
  onDelete: (task: Task) => Promise<void>;
  onEditTitleChange: (value: string) => void;
  onEditDescriptionChange: (value: string) => void;
}

export default function TaskItem({
  task,
  isUpdating,
  isDeleting,
  isEditing,
  editTitle,
  editDescription,
  isSavingEdit,
  onToggle,
  onStartEditing,
  onSaveEdit,
  onCancelEditing,
  onDelete,
  onEditTitleChange,
  onEditDescriptionChange,
}: TaskItemProps) {
  function formatDate(date: string): string {
    return new Date(date).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <article className="task-row">
      <button
        type="button"
        className={`task-status ${
          task.isCompleted ? 'is-completed' : 'is-pending'
        }`}
        onClick={() => void onToggle(task)}
        disabled={isUpdating || isDeleting || isEditing}
        aria-label={
          task.isCompleted
            ? `Reopen ${task.title}`
            : `Complete ${task.title}`
        }
        title={
          task.isCompleted
            ? 'Reopen task'
            : 'Mark as completed'
        }
      >
        {isUpdating ? '...' : task.isCompleted ? '✓' : '○'}
      </button>

      <div className="task-information">
        {isEditing ? (
          <form
            className="edit-task-form"
            onSubmit={(event) => void onSaveEdit(event, task)}
          >
            <div className="form-group">
              <label htmlFor={`edit-title-${task.id}`}>
                Task title
              </label>

              <input
                id={`edit-title-${task.id}`}
                type="text"
                value={editTitle}
                onChange={(event) =>
                  onEditTitleChange(event.target.value)
                }
                maxLength={200}
                required
                autoFocus
              />
            </div>

            <div className="form-group">
              <label htmlFor={`edit-description-${task.id}`}>
                Description
              </label>

              <textarea
                id={`edit-description-${task.id}`}
                value={editDescription}
                onChange={(event) =>
                  onEditDescriptionChange(event.target.value)
                }
                rows={3}
              />
            </div>

            <div className="edit-task-actions">
              <button
                type="submit"
                className="save-task-button"
                disabled={isSavingEdit}
              >
                {isSavingEdit ? 'Saving...' : 'Save changes'}
              </button>

              <button
                type="button"
                className="cancel-edit-button"
                onClick={onCancelEditing}
                disabled={isSavingEdit}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            <h3
              className={
                task.isCompleted
                  ? 'task-title completed'
                  : 'task-title'
              }
            >
              {task.title}
            </h3>

            <p>
              {task.description || 'No description provided.'}
            </p>
          </>
        )}
      </div>

      <div className="task-meta">
        {!isEditing && (
          <>
            <span
              className={`task-badge ${
                task.isCompleted
                  ? 'badge-completed'
                  : 'badge-pending'
              }`}
            >
              {task.isCompleted ? 'Completed' : 'Pending'}
            </span>

            <time>{formatDate(task.createdAt)}</time>
          </>
        )}

        <div className="task-actions">
          {!isEditing && (
            <button
              type="button"
              className="edit-task-button"
              onClick={() => onStartEditing(task)}
              disabled={isUpdating || isDeleting}
            >
              Edit
            </button>
          )}

          <button
            type="button"
            className="delete-task-button"
            onClick={() => void onDelete(task)}
            disabled={isDeleting || isUpdating || isEditing}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  );
}
