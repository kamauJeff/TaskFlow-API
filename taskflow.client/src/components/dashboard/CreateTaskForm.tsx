
import { useState } from 'react';

interface CreateTaskFormProps {
  isCreating: boolean;
  onCreate: (title: string, description: string) => Promise<boolean>;
}

export default function CreateTaskForm({
  isCreating,
  onCreate,
}: CreateTaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    const created = await onCreate(
      title.trim(),
      description.trim(),
    );

    if (created) {
      setTitle('');
      setDescription('');
    }
  }

  return (
    <form
      className="create-task-form"
      onSubmit={(event) => void handleSubmit(event)}
    >
      <h3>Create a new task</h3>

      <div className="form-group">
        <label htmlFor="task-title">Task title</label>

        <input
          id="task-title"
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Learn React fundamentals"
          maxLength={200}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="task-description">
          Description
        </label>

        <textarea
          id="task-description"
          value={description}
          onChange={(event) =>
            setDescription(event.target.value)
          }
          placeholder="Describe what needs to be done..."
          rows={3}
        />
      </div>

      <button
        type="submit"
        className="add-task-button"
        disabled={isCreating}
      >
        {isCreating ? 'Creating task...' : 'Create task'}
      </button>
    </form>
  );
}
