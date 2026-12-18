
import { Link } from 'react-router';
interface DashboardSidebarProps {
  user: string | null;
  onLogout: () => void;
}

export default function DashboardSidebar({
  user,
  onLogout,
}: DashboardSidebarProps) {
  return (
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
          onClick={onLogout}
        >
          Sign out
        </button>
      </div>
    </aside>
  );
}
