
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { taskService } from '../../services/taskService';

import type { Task } from '../../types/task';

type TaskStatusFilter = 'all' | 'completed' | 'pending';

type TaskSortOption =
  | 'newest'
  | 'oldest'
  | 'title-asc'
  | 'title-desc';

const PAGE_SIZE = 10;

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [statusFilter, setStatusFilter] =
    useState<TaskStatusFilter>('all');

  const [sortOption, setSortOption] =
    useState<TaskSortOption>('newest');

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const [editingTaskId, setEditingTaskId] =
    useState<number | null>(null);

  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [deletingTaskIds, setDeletingTaskIds] = useState<number[]>([]);
  const [updatingTaskIds, setUpdatingTaskIds] = useState<number[]>([]);

  const [successMessage, setSuccessMessage] = useState('');

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const loadTasks = useCallback(async () => {
    setIsLoading(true);

    try {
      setError('');

      const response = await taskService.getAll({
        page,
        pageSize: PAGE_SIZE,
        search: appliedSearch || undefined,
        isCompleted:
          statusFilter === 'all'
            ? undefined
            : statusFilter === 'completed',
        sortBy: sortOption.startsWith('title')
          ? 'title'
          : 'createdAt',
        descending:
          sortOption === 'newest' ||
          sortOption === 'title-desc',
      });

      // If the current page becomes empty after deleting
      // its last task, move back one page.
      if (
        response.items.length === 0 &&
        page > 1 &&
        response.totalCount > 0
      ) {
        setTotalCount(response.totalCount);
        setPage((currentPage) => currentPage - 1);
        return;
      }

      setTasks(response.items);
      setTotalCount(response.totalCount);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load your tasks. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, appliedSearch, statusFilter, sortOption]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    setSuccessMessage('');
    setPage(1);
    setAppliedSearch(searchTerm.trim());
  }

  function handleStatusFilter(value: TaskStatusFilter): void {
    setStatusFilter(value);
    setPage(1);
    setSuccessMessage('');
  }

  function handleSort(value: TaskSortOption): void {
    setSortOption(value);
    setPage(1);
    setSuccessMessage('');
  }

  async function handleCreateTask(
    event: React.FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (!title.trim()) {
      setError('Task title cannot be empty.');
      return;
    }

    setError('');
    setSuccessMessage('');
    setIsCreating(true);

    try {
      await taskService.create({
        title: title.trim(),
        description: description.trim(),
      });

      setTitle('');
      setDescription('');
      setShowCreateForm(false);

      setSuccessMessage('Task created successfully.');

      if (page !== 1) {
        setPage(1);
      } else {
        await loadTasks();
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to create your task. Please try again.',
      );
    } finally {
      setIsCreating(false);
    }
  }

  function handleStartEditing(task: Task): void {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setError('');
    setSuccessMessage('');
  }

  function handleCancelEditing(): void {
    setEditingTaskId(null);
    setEditTitle('');
    setEditDescription('');
  }

  async function handleSaveEdit(
    event: React.FormEvent<HTMLFormElement>,
    task: Task,
  ): Promise<void> {
    event.preventDefault();

    if (!editTitle.trim()) {
      setError('Task title cannot be empty.');
      return;
    }

    setError('');
    setSuccessMessage('');
    setIsSavingEdit(true);

    try {
      const updatedTask = await taskService.update(task.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        isCompleted: task.isCompleted,
      });

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === updatedTask.id
            ? updatedTask
            : currentTask,
        ),
      );

      handleCancelEditing();
      setSuccessMessage('Task updated successfully.');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to update the task. Please try again.',
      );
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function handleDeleteTask(task: Task): Promise<void> {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${task.title}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setError('');
    setSuccessMessage('');

    setDeletingTaskIds((currentIds) => [
      ...currentIds,
      task.id,
    ]);

    try {
      await taskService.delete(task.id);

      setTasks((currentTasks) =>
        currentTasks.filter(
          (currentTask) => currentTask.id !== task.id,
        ),
      );

      setTotalCount((currentCount) =>
        Math.max(0, currentCount - 1),
      );

      if (editingTaskId === task.id) {
        handleCancelEditing();
      }

      setSuccessMessage('Task deleted successfully.');

      await loadTasks();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to delete the task. Please try again.',
      );
    } finally {
      setDeletingTaskIds((currentIds) =>
        currentIds.filter((id) => id !== task.id),
      );
    }
  }

  async function handleToggleTask(task: Task): Promise<void> {
    if (updatingTaskIds.includes(task.id)) {
      return;
    }

    setError('');
    setSuccessMessage('');

    setUpdatingTaskIds((currentIds) => [
      ...currentIds,
      task.id,
    ]);

    try {
      const updatedTask = await taskService.update(task.id, {
        title: task.title,
        description: task.description,
        isCompleted: !task.isCompleted,
      });

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === updatedTask.id
            ? updatedTask
            : currentTask,
        ),
      );

      setSuccessMessage(
        updatedTask.isCompleted
          ? 'Task marked as completed.'
          : 'Task reopened successfully.',
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to update the task. Please try again.',
      );
    } finally {
      setUpdatingTaskIds((currentIds) =>
        currentIds.filter((id) => id !== task.id),
      );
    }
  }

  function handleLogout(): void {
    logout();
    navigate('/login', { replace: true });
  }

  const completedTasks = tasks.filter(
    (task) => task.isCompleted,
  ).length;

  const pendingTasks = tasks.filter(
    (task) => !task.isCompleted,
  ).length;

  const completionRate =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0;

  function formatDate(date: string): string {
    return new Date(date).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/dashboard" className="dashboard-brand">
          <span className="brand-icon">T</span>
          <span>TaskFlow</span>
        </Link>

        <div className="sidebar-section">
          <p className="sidebar-heading">WORKSPACE</p>

          <Link to="/dashboard" className="sidebar-link active">
            <span>▦</span>
            Dashboard
          </Link>

          <a href="#tasks" className="sidebar-link">
            <span>☷</span>
            My Tasks
          </a>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {user?.charAt(0).toUpperCase() ?? 'U'}
            </div>

            <div className="user-details">
              <strong>Signed in</strong>
              <span title={user ?? ''}>{user ?? 'User'}</span>
            </div>
          </div>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="dashboard-eyebrow">OVERVIEW</p>
            <h1>Dashboard</h1>
            <p className="dashboard-subtitle">
              Here's what's happening with your tasks.
            </p>
          </div>

          <div className="dashboard-date">
            {new Date().toLocaleDateString(undefined, {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
        </header>

        <section className="stats-grid">
          <article className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Matching tasks</span>
              <span className="stat-icon total-icon">▤</span>
            </div>
            <strong className="stat-value">
              {isLoading ? '—' : totalCount}
            </strong>
            <span className="stat-description">
              Tasks matching your filters
            </span>
          </article>

          <article className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Completed</span>
              <span className="stat-icon completed-icon">✓</span>
            </div>
            <strong className="stat-value">
              {isLoading ? '—' : completedTasks}
            </strong>
            <span className="stat-description">
              Completed on this page
            </span>
          </article>

          <article className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Pending</span>
              <span className="stat-icon pending-icon">◷</span>
            </div>
            <strong className="stat-value">
              {isLoading ? '—' : pendingTasks}
            </strong>
            <span className="stat-description">
              Pending on this page
            </span>
          </article>

          <article className="stat-card">
            <div className="stat-card-top">
              <span className="stat-label">Completion rate</span>
              <span className="stat-icon rate-icon">%</span>
            </div>
            <strong className="stat-value">
              {isLoading ? '—' : `${completionRate}%`}
            </strong>
            <span className="stat-description">
              Based on this page
            </span>
          </article>
        </section>

        <section className="tasks-panel" id="tasks">
          <div className="tasks-panel-header">
            <div>
              <h2>My tasks</h2>
              <p>Manage, search and organize your tasks.</p>
            </div>

            <div className="tasks-header-actions">
              <button
                className="add-task-button"
                onClick={() => {
                  setShowCreateForm(!showCreateForm);
                  setError('');
                  setSuccessMessage('');
                }}
              >
                {showCreateForm ? 'Cancel' : '+ Add task'}
              </button>
            </div>
          </div>

          <div className="task-filters">
            <form
              className="task-search-form"
              onSubmit={handleSearch}
            >
              <input
                type="search"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search tasks..."
                aria-label="Search tasks"
              />

              <button type="submit" className="search-button">
                Search
              </button>
            </form>

            <div className="task-filter-controls">
              <div className="filter-group">
                <label htmlFor="status-filter">Status</label>
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(event) =>
                    handleStatusFilter(
                      event.target.value as TaskStatusFilter,
                    )
                  }
                >
                  <option value="all">All tasks</option>
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="filter-group">
                <label htmlFor="sort-filter">Sort by</label>
                <select
                  id="sort-filter"
                  value={sortOption}
                  onChange={(event) =>
                    handleSort(event.target.value as TaskSortOption)
                  }
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="title-asc">Title A–Z</option>
                  <option value="title-desc">Title Z–A</option>
                </select>
              </div>
            </div>
          </div>

          {appliedSearch && (
            <div className="active-search">
              Searching for: <strong>{appliedSearch}</strong>

              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setAppliedSearch('');
                  setPage(1);
                }}
              >
                Clear search
              </button>
            </div>
          )}

          {showCreateForm && (
            <form
              className="create-task-form"
              onSubmit={handleCreateTask}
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
          )}

          {successMessage && (
            <p className="task-success" role="status">
              {successMessage}
            </p>
          )}

          {!isLoading && error && (
            <div className="dashboard-error" role="alert">
              {error}
            </div>
          )}

          {isLoading && (
            <div className="dashboard-message">
              Loading your tasks...
            </div>
          )}

          {!isLoading && !error && tasks.length === 0 && (
            <div className="dashboard-message">
              <h3>No tasks found</h3>
              <p>
                Try changing your search or filters, or create a new task.
              </p>
            </div>
          )}

          {!isLoading && !error && tasks.length > 0 && (
            <div className="task-list">
              {tasks.map((task) => {
                const isUpdating = updatingTaskIds.includes(task.id);
                const isDeleting = deletingTaskIds.includes(task.id);
                const isEditing = editingTaskId === task.id;

                return (
                  <article className="task-row" key={task.id}>
                    <button
                      type="button"
                      className={`task-status ${
                        task.isCompleted
                          ? 'is-completed'
                          : 'is-pending'
                      }`}
                      onClick={() => void handleToggleTask(task)}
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
                      {isUpdating
                        ? '...'
                        : task.isCompleted
                          ? '✓'
                          : '○'}
                    </button>

                    <div className="task-information">
                      {isEditing ? (
                        <form
                          className="edit-task-form"
                          onSubmit={(event) =>
                            void handleSaveEdit(event, task)
                          }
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
                                setEditTitle(event.target.value)
                              }
                              maxLength={200}
                              required
                              autoFocus
                            />
                          </div>

                          <div className="form-group">
                            <label
                              htmlFor={`edit-description-${task.id}`}
                            >
                              Description
                            </label>
                            <textarea
                              id={`edit-description-${task.id}`}
                              value={editDescription}
                              onChange={(event) =>
                                setEditDescription(event.target.value)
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
                              {isSavingEdit
                                ? 'Saving...'
                                : 'Save changes'}
                            </button>

                            <button
                              type="button"
                              className="cancel-edit-button"
                              onClick={handleCancelEditing}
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
                            onClick={() => handleStartEditing(task)}
                            disabled={isUpdating || isDeleting}
                          >
                            Edit
                          </button>
                        )}

                        <button
                          type="button"
                          className="delete-task-button"
                          onClick={() => void handleDeleteTask(task)}
                          disabled={
                            isDeleting || isUpdating || isEditing
                          }
                        >
                          {isDeleting ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {!isLoading && !error && totalCount > 0 && (
            <div className="pagination">
              <span>
                Page {page} of {totalPages} · {totalCount} matching tasks
              </span>

              <div className="pagination-buttons">
                <button
                  type="button"
                  onClick={() =>
                    setPage((currentPage) => currentPage - 1)
                  }
                  disabled={page <= 1 || isLoading}
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPage((currentPage) => currentPage + 1)
                  }
                  disabled={page >= totalPages || isLoading}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
