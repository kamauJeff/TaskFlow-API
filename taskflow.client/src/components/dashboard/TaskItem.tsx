
import type { FormEvent } from 'react';

import type { Task } from '../../types/task';
import EditTaskForm from './EditTaskForm';

interface TaskItemProps {
  task: Task;
  isUpdating: boolean;
  isDeleting: boolean;
  isEditing: boolean;
  isSavingEdit: boolean;
  onToggle: (task: Task) => Promise<void>;
  onStartEditing: (task: Task) => void;
  onSaveEdit: (
    event: FormEvent<HTMLFormElement>,
    task: Task,
    title: string,
    description: string,
  ) => Promise<void>;
  onCancelEditing: () => void;
  onDelete: (task: Task) => Promise<void>;
}

export default function TaskItem({
  task,
  isUpdating,
  isDeleting,
  isEditing,
  isSavingEdit,
  onToggle,
  onStartEditing,
  onSaveEdit,
  onCancelEditing,
  onDelete,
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
          <EditTaskForm
            task={task}
            isSaving={isSavingEdit}
            onSave={onSaveEdit}
            onCancel={onCancelEditing}
          />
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
