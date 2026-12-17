
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import { useAuth } from '../../context/AuthContext';
import { ApiError } from '../../services/api';
import { taskService } from '../../services/taskService';

import type { Task } from '../../types/task';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isActive = true;

    async function loadTasks(): Promise<void> {
      try {
        const response = await taskService.getAll({
          page: 1,
          pageSize: 100,
          sortBy: 'createdAt',
          descending: true,
        });

        if (isActive) {
          setTasks(response.items);
          setTotalCount(response.totalCount);
        }
      } catch (err) {
        if (isActive) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Unable to load your tasks. Please try again.',
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadTasks();

    return () => {
      isActive = false;
    };
  }, []);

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
              <span className="stat-label">Total tasks</span>
              <span className="stat-icon total-icon">▤</span>
            </div>
            <strong className="stat-value">
              {isLoading ? '—' : totalCount}
            </strong>
            <span className="stat-description">
              All your tasks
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
              Completed tasks in loaded results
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
              Tasks awaiting completion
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
              Based on loaded results
            </span>
          </article>
        </section>

        <section className="tasks-panel" id="tasks">
          <div className="tasks-panel-header">
            <div>
              <h2>Recent tasks</h2>
              <p>
                Your latest tasks from TaskFlow.
              </p>
            </div>

            <span className="task-count">
              {totalCount} total
            </span>
          </div>

          {isLoading && (
            <div className="dashboard-message">
              Loading your tasks...
            </div>
          )}

          {!isLoading && error && (
            <div className="dashboard-error" role="alert">
              {error}
            </div>
          )}

          {!isLoading && !error && tasks.length === 0 && (
            <div className="dashboard-message">
              <h3>No tasks yet</h3>
              <p>Your tasks will appear here when you create them.</p>
            </div>
          )}

          {!isLoading && !error && tasks.length > 0 && (
            <div className="task-list">
              {tasks.map((task) => (
                <article className="task-row" key={task.id}>
                  <div
                    className={`task-status ${
                      task.isCompleted ? 'is-completed' : 'is-pending'
                    }`}
                  >
                    {task.isCompleted ? '✓' : '○'}
                  </div>

                  <div className="task-information">
                    <h3
                      className={
                        task.isCompleted ? 'task-title completed' : 'task-title'
                      }
                    >
                      {task.title}
                    </h3>

                    <p>
                      {task.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="task-meta">
                    <span
                      className={`task-badge ${
                        task.isCompleted ? 'badge-completed' : 'badge-pending'
                      }`}
                    >
                      {task.isCompleted ? 'Completed' : 'Pending'}
                    </span>

                    <time>{formatDate(task.createdAt)}</time>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!isLoading && !error && totalCount > tasks.length && (
            <p className="task-list-note">
              Showing the latest {tasks.length} of {totalCount} tasks.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

