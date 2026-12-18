
interface DashboardHeaderProps {
  title: string;
  subtitle: string;
  eyebrow: string;
}

export default function DashboardHeader({
  title,
  subtitle,
  eyebrow,
}: DashboardHeaderProps) {
  const currentDate = new Date().toLocaleDateString(
    undefined,
    {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    },
  );

  return (
    <header className="dashboard-header">
      <div>
        <p className="dashboard-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="dashboard-subtitle">{subtitle}</p>
      </div>

      <div className="dashboard-date">
        {currentDate}
      </div>
    </header>
  );
}
