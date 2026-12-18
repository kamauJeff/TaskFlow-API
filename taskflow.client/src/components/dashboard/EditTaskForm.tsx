
import { useState } from 'react';
import type { FormEvent } from 'react';

import type { Task } from '../../types/task';

interface EditTaskFormProps {
  task: Task;
  isSaving: boolean;
  onSave: (
    event: FormEvent<HTMLFormElement>,
    task: Task,
    title: string,
    description: string,
  ) => Promise<void>;
  onCancel: () => void;
}

export default function EditTaskForm({
  task,
  isSaving,
  onSave,
  onCancel,
}: EditTaskFormProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(
    task.description,
  );

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): void {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    void onSave(event, task, title.trim(), description.trim());
  }

  return (
    <form
      className="edit-task-form"
      onSubmit={handleSubmit}
    >
      <div className="form-group">
        <label htmlFor={`edit-title-${task.id}`}>
          Task title
        </label>

        <input
          id={`edit-title-${task.id}`}
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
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
          value={description}
          onChange={(event) =>
            setDescription(event.target.value)
          }
          rows={3}
        />
      </div>

      <div className="edit-task-actions">
        <button
          type="submit"
          className="save-task-button"
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save changes'}
        </button>

        <button
          type="button"
          className="cancel-edit-button"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
