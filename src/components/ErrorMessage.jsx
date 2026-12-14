import { AlertOctagon, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';

const ICONS = { error: AlertOctagon, success: CheckCircle2, info: Info, warning: TriangleAlert };

/** One component for error, success, info and warning banners. Text only, never HTML. */
export default function ErrorMessage({ message, variant = 'error', onRetry, onDismiss, title }) {
  if (!message) return null;
  const Icon = ICONS[variant];
  return (
    <div className={`notice notice-${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <Icon size={18} />
      <div className="notice-body">
        {title && <strong>{title} </strong>}
        <span>{message}</span>
      </div>
      {onRetry && <button className="btn btn-ghost btn-sm" onClick={onRetry}>Try again</button>}
      {onDismiss && <button className="icon-btn" onClick={onDismiss} aria-label="Dismiss"><X size={16} /></button>}
    </div>
  );
}
