
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';

import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { taskService } from '../../services/taskService';

import { useTasks } from '../../hooks/useTasks';
import TaskFilters from '../../components/dashboard/TaskFilters';
import DashboardStats from '../../components/dashboard/DashboardStats';
import TaskItem from '../../components/dashboard/TaskItem';
import CreateTaskForm from '../../components/dashboard/CreateTaskForm';

import type { Task } from '../../types/task';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const {
    tasks,
    totalCount,
    page,
    setPage,
    totalPages,
    isLoading,
    error,
    setError,
    searchTerm,
    setSearchTerm,
    appliedSearch,
    statusFilter,
    sortOption,
    loadTasks,
    applySearch,
    changeStatusFilter,
    changeSortOption,
    clearSearch,
  } = useTasks();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [editingTaskId, setEditingTaskId] =
    useState<number | null>(null);

  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [deletingTaskIds, setDeletingTaskIds] = useState<number[]>([]);
  const [updatingTaskIds, setUpdatingTaskIds] = useState<number[]>([]);

  const [successMessage, setSuccessMessage] = useState('');

  function handleSearch(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSuccessMessage('');
    applySearch(searchTerm);
  }

  function handleFilterChange(
    value: 'all' | 'completed' | 'pending',
  ): void {
    changeStatusFilter(value);
    setSuccessMessage('');
  }

  function handleSortChange(
    value: 'newest' | 'oldest' | 'title-asc' | 'title-desc',
  ): void {
    changeSortOption(value);
    setSuccessMessage('');
  }

  function handleClearSearch(): void {
    clearSearch();
    setSuccessMessage('');
  }

  async function handleCreateTask(
    taskTitle: string,
    taskDescription: string,
  ): Promise<boolean> {
    if (!taskTitle.trim()) {
      setError('Task title cannot be empty.');
      return false;
    }

    setError('');
    setSuccessMessage('');
    setIsCreating(true);

    try {
      await taskService.create({
        title: taskTitle.trim(),
        description: taskDescription.trim(),
      });

      setShowCreateForm(false);
      setSuccessMessage('Task created successfully.');

      if (page !== 1) {
        setPage(1);
      } else {
        await loadTasks();
      }

      return true;
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to create your task. Please try again.',
      );

      return false;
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
    event: FormEvent<HTMLFormElement>,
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
      await taskService.update(task.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        isCompleted: task.isCompleted,
      });

      handleCancelEditing();
      setSuccessMessage('Task updated successfully.');

      await loadTasks();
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

      setSuccessMessage(
        updatedTask.isCompleted
          ? 'Task marked as completed.'
          : 'Task reopened successfully.',
      );

      await loadTasks();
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

        <DashboardStats
          totalCount={totalCount}
          completedTasks={completedTasks}
          pendingTasks={pendingTasks}
          completionRate={completionRate}
          isLoading={isLoading}
        />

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

          <TaskFilters
            searchTerm={searchTerm}
            appliedSearch={appliedSearch}
            statusFilter={statusFilter}
            sortOption={sortOption}
            onSearchTermChange={setSearchTerm}
            onSearch={handleSearch}
            onStatusFilterChange={handleFilterChange}
            onSortChange={handleSortChange}
            onClearSearch={handleClearSearch}
          />

          {showCreateForm && (
            <CreateTaskForm
              isCreating={isCreating}
              onCreate={handleCreateTask}
            />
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
              {tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  isUpdating={updatingTaskIds.includes(task.id)}
                  isDeleting={deletingTaskIds.includes(task.id)}
                  isEditing={editingTaskId === task.id}
                  editTitle={editTitle}
                  editDescription={editDescription}
                  isSavingEdit={isSavingEdit}
                  onToggle={handleToggleTask}
                  onStartEditing={handleStartEditing}
                  onSaveEdit={handleSaveEdit}
                  onCancelEditing={handleCancelEditing}
                  onDelete={handleDeleteTask}
                  onEditTitleChange={setEditTitle}
                  onEditDescriptionChange={setEditDescription}
                />
              ))}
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
