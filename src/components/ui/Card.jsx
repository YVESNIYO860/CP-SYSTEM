import { cn } from '../../lib/utils';

export function Card({ children, className, onClick }) {
  return (
    <div
      className={cn('glass-card p-6', onClick && 'cursor-pointer hover:-translate-y-1 transition-transform duration-200', className)}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function StatCard({ icon, label, value, color = 'primary', trend }) {
  const colors = {
    primary: 'bg-primary-600/20 text-primary-400 border-primary-500/20',
    success: 'bg-accent-500/20 text-accent-400 border-accent-500/20',
    warning: 'bg-warning-500/20 text-warning-400 border-warning-500/20',
    danger: 'bg-danger-500/20 text-danger-400 border-danger-500/20',
  };

  return (
    <div className="glass-card p-5 flex items-center gap-5 hover:border-primary-500/40 transition-all duration-300 hover:-translate-y-1">
      <div className={cn('p-3 rounded-xl border', colors[color])}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-black text-surface-400 uppercase tracking-widest">{label}</p>
        <p className="text-2xl font-black text-surface-900 mt-0.5 tracking-tighter">{value}</p>
        {trend && <p className="text-[10px] font-bold text-surface-500 mt-1">{trend}</p>}
      </div>
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="p-4 rounded-2xl bg-surface-50 border border-surface-200 mb-6">
        <div className="text-surface-400">{icon}</div>
      </div>
      <h3 className="text-lg font-black text-surface-900 mb-1">{title}</h3>
      <p className="text-sm text-surface-500 max-w-sm font-medium">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
