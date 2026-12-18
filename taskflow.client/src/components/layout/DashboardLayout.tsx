
import type { ReactNode } from 'react';

interface DashboardLayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
}

export default function DashboardLayout({
  sidebar,
  children,
}: DashboardLayoutProps) {
  return (
    <div className="dashboard-layout">
      {sidebar}

      <main className="dashboard-main">
        {children}
      </main>
    </div>
  );
}
