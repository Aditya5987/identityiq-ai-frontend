

import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: ReactNode;
  critical?: boolean;
}

export default function StatCard({
  title,
  value,
  description,
  icon,
  critical = false,
}: StatCardProps) {
  return (
    <div className={`stat-card ${critical ? "critical-card" : ""}`}>
      <div className="stat-top">
        <span>{title}</span>
        {icon}
      </div>

      <h2>{value}</h2>
      <p>{description}</p>
    </div>
  );
}
