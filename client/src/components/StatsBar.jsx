import { Layers, AlertTriangle, Clock, CheckCircle2, Flame } from 'lucide-react';

export default function StatsBar({ stats }) {
  const cards = [
    { label: 'Total Incidents', value: stats.total, icon: Layers, tone: 'neutral' },
    { label: 'Open', value: stats.open, icon: AlertTriangle, tone: 'open' },
    { label: 'Investigating', value: stats.investigating, icon: Clock, tone: 'investigating' },
    { label: 'Resolved', value: stats.resolved, icon: CheckCircle2, tone: 'resolved' },
    { label: 'Critical', value: stats.critical, icon: Flame, tone: 'critical' },
  ];

  return (
    <div className="stats-grid">
      {cards.map(({ label, value, icon: Icon, tone }) => (
        <div key={label} className={`stat-card tone-${tone}`}>
          <div className="stat-top">
            <span className="stat-label">{label}</span>
            <Icon size={18} className="stat-icon" />
          </div>
          <div className="stat-value">{value ?? 0}</div>
        </div>
      ))}
    </div>
  );
}