
interface DashboardStatsProps {
  totalCount: number;
  completedTasks: number;
  pendingTasks: number;
  completionRate: number;
  isLoading: boolean;
}

export default function DashboardStats({
  totalCount,
  completedTasks,
  pendingTasks,
  completionRate,
  isLoading,
}: DashboardStatsProps) {
  return (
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
  );
}
