import { cn } from '../../lib/utils';

export function Button({ children, variant = 'primary', size = 'md', className, ...props }) {
  const base = 'inline-flex items-center gap-2 font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-primary-600 hover:bg-primary-500 text-surface-50 shadow-lg shadow-primary-900/40 hover:shadow-primary-900/60 hover:-translate-y-0.5 active:translate-y-0',
    secondary: 'bg-surface-700 hover:bg-surface-600 text-surface-100 border border-surface-600 hover:border-surface-500 hover:-translate-y-0.5 active:translate-y-0',
    danger: 'bg-danger-600 hover:bg-danger-500 text-surface-50 shadow-lg shadow-danger-900/30 hover:-translate-y-0.5 active:translate-y-0',
    ghost: 'text-surface-300 hover:text-surface-50 hover:bg-surface-700/60',
    success: 'bg-accent-600 hover:bg-accent-500 text-surface-50 shadow-lg shadow-accent-900/30 hover:-translate-y-0.5 active:translate-y-0',
  };
  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}

export function Input({ label, error, className, ...props }) {
  return (
    <div className="space-y-1">
      {label && <label className="label-text">{label}</label>}
      <input
        className={cn('input-field', error && 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20', className)}
        {...props}
      />
      {error && <p className="text-xs text-danger-400 mt-1">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, className, ...props }) {
  return (
    <div className="space-y-1">
      {label && <label className="label-text">{label}</label>}
      <select
        className={cn('input-field bg-surface-900/80', error && 'border-danger-500', className)}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-danger-400 mt-1">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, className, ...props }) {
  return (
    <div className="space-y-1">
      {label && <label className="label-text">{label}</label>}
      <textarea
        rows={4}
        className={cn('input-field resize-none', error && 'border-danger-500', className)}
        {...props}
      />
      {error && <p className="text-xs text-danger-400 mt-1">{error}</p>}
    </div>
  );
}

export function Badge({ children, variant = 'neutral', className }) {
  const variants = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    primary: 'badge-primary',
    neutral: 'badge-neutral',
  };
  return <span className={cn('badge', variants[variant], className)}>{children}</span>;
}

export function Spinner({ size = 'md' }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-8 w-8' };
  return (
    <div className={cn('animate-spin rounded-full border-2 border-surface-600 border-t-primary-500', sizes[size])} />
  );
}

export function Avatar({ name = '', size = 'md', email = '', src = null, className }) {
  const sizes = {
    sm: 'h-7 w-7 text-[10px]',
    md: 'h-9 w-9 text-xs',
    lg: 'h-12 w-12 text-sm',
    xl: 'h-16 w-16 text-lg',
  };

  // Automated photo generation based on email or name
  // Using Dicebear initials with an earthy background
  const seed = email || name || 'default';
  const autoSrc = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b2533e,1b4d4d,bc6c25,956e43&fontFamily=Georgia&fontWeight=700`;

  return (
    <div className={cn(
      "rounded-full overflow-hidden bg-surface-100 flex items-center justify-center border border-surface-200 shrink-0 shadow-sm transition-transform hover:scale-105",
      sizes[size],
      className
    )}>
      <img 
        src={src || autoSrc} 
        alt={name} 
        className="w-full h-full object-cover"
        onError={(e) => { e.target.src = autoSrc; }}
      />
    </div>
  );
}

export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Delete', variant = 'danger' }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm modal-overlay">
      <div className="modal-content glass-card w-full max-w-md shadow-2xl p-6">
        <h2 className="text-lg font-semibold text-surface-50 mb-2">{title}</h2>
        <p className="text-sm text-surface-400 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant={variant} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}
