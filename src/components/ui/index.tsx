import React from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Info,
  X,
  Flag,
  ChevronRight,
} from 'lucide-react';
import type { TaskPriority, TaskStatus, ToastItem } from '../../types';

// --- BUTTON ---
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--bg-card)] disabled:opacity-50 disabled:pointer-events-none select-none';

  const variants: Record<string, string> = {
    primary: 'bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-[var(--shadow-xs)] active:scale-[0.99]',
    secondary:
      'bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--border-color)]/70',
    outline:
      'bg-[var(--bg-card)] text-[var(--text-primary)] border border-[var(--border-color)] hover:bg-[var(--bg-elevated)] hover:border-[var(--text-muted)]/50',
    ghost:
      'bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
    danger:
      'bg-[#EF4444] text-white hover:bg-[#DC2626] shadow-[var(--shadow-xs)]',
  };

  const sizes: Record<string, string> = {
    sm: 'h-8 px-3 text-[13px] rounded-[8px]',
    md: 'h-9 px-3.5 text-[13.5px] rounded-[10px]',
    lg: 'h-10 px-4.5 text-[14px] rounded-[10px]',
    icon: 'h-9 w-9 rounded-[10px] p-0',
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// --- INPUT & TEXTAREA & SELECT ---
const fieldBase =
  'w-full rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] px-3 text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors duration-150 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className = '', ...props }, ref) => (
  <input ref={ref} className={`${fieldBase} h-9.5 ${className}`} {...props} />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className = '', ...props }, ref) => (
  <textarea ref={ref} className={`${fieldBase} py-2.5 resize-none ${className}`} {...props} />
));
Textarea.displayName = 'Textarea';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className = '', children, ...props }, ref) => (
  <select
    ref={ref}
    className={`${fieldBase} h-9.5 pr-8 appearance-none bg-no-repeat bg-[right_0.65rem_center] bg-[length:14px]`}
    style={{
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2394A3B8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
    }}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';

// --- CARD ---
export const Card: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }
> = ({ interactive = false, className = '', children, ...props }) => (
  <div
    className={`rounded-[12px] border border-[var(--border-color)] bg-[var(--bg-card)] shadow-[var(--shadow-xs)] ${
      interactive
        ? 'transition-all duration-150 hover:border-[var(--text-muted)]/50 hover:shadow-[var(--shadow-sm)] cursor-pointer'
        : ''
    } ${className}`}
    {...props}
  >
    {children}
  </div>
);

// --- PRIORITY BADGE ---
export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; color: string; bg: string; dot: string; rank: number }
> = {
  urgent: {
    label: 'Urgent',
    color: '#EF4444',
    bg: 'var(--danger-bg)',
    dot: '#EF4444',
    rank: 4,
  },
  high: {
    label: 'High',
    color: '#D97706',
    bg: 'var(--warning-bg)',
    dot: '#F59E0B',
    rank: 3,
  },
  medium: {
    label: 'Medium',
    color: '#2563EB',
    bg: 'var(--info-bg)',
    dot: '#3B82F6',
    rank: 2,
  },
  low: {
    label: 'Low',
    color: 'var(--text-secondary)',
    bg: 'var(--bg-elevated)',
    dot: '#94A3B8',
    rank: 1,
  },
};

export const PriorityBadge: React.FC<{
  priority: TaskPriority;
  compact?: boolean;
  showIcon?: boolean;
}> = ({ priority, compact = false, showIcon = false }) => {
  const cfg = PRIORITY_CONFIG[priority];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-[11.5px]'
      }`}
      style={{ backgroundColor: cfg.bg, color: cfg.color }}
    >
      {showIcon ? (
        <Flag className="h-3 w-3" />
      ) : (
        <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: cfg.dot }} />
      )}
      {cfg.label}
    </span>
  );
};

// --- STATUS BADGE ---
export const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; color: string; bg: string; dot: string }
> = {
  todo: {
    label: 'To Do',
    color: 'var(--text-secondary)',
    bg: 'var(--bg-elevated)',
    dot: '#94A3B8',
  },
  in_progress: {
    label: 'In Progress',
    color: '#2563EB',
    bg: 'var(--info-bg)',
    dot: '#3B82F6',
  },
  review: {
    label: 'Review',
    color: '#D97706',
    bg: 'var(--warning-bg)',
    dot: '#F59E0B',
  },
  completed: {
    label: 'Completed',
    color: '#16A34A',
    bg: 'var(--success-bg)',
    dot: '#16A34A',
  },
};

export const StatusBadge: React.FC<{ status: TaskStatus; compact?: boolean }> = ({
  status,
  compact = false,
}) => {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-[11.5px]'
      }`}
      style={{ backgroundColor: cfg.bg, color: cfg.color }}
    >
      {status === 'completed' ? (
        <CheckCircle2 className="h-3 w-3" />
      ) : status === 'in_progress' ? (
        <Clock className="h-3 w-3" />
      ) : (
        <Circle className="h-2.5 w-2.5" />
      )}
      {cfg.label}
    </span>
  );
};

// --- PROGRESS BAR ---
export const ProgressBar: React.FC<{
  value: number;
  color?: string;
  height?: number;
  className?: string;
}> = ({ value, color = '#2563EB', height = 6, className = '' }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[var(--bg-elevated)] ${className}`}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out"
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
};

// --- TOGGLE SWITCH ---
export const Switch: React.FC<{
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
}> = ({ checked, onChange, ariaLabel }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/50 ${
      checked ? 'bg-[#2563EB]' : 'bg-[var(--border-color)]'
    }`}
  >
    <span
      className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-150 ${
        checked ? 'translate-x-5' : 'translate-x-1'
      }`}
    />
  </button>
);

// --- AVATAR ---
export const Avatar: React.FC<{
  initials: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}> = ({ initials, size = 'md', className = '' }) => {
  const sizes = {
    sm: 'h-7 w-7 text-[11px]',
    md: 'h-8.5 w-8.5 text-[12px]',
    lg: 'h-10 w-10 text-[13.5px]',
    xl: 'h-14 w-14 text-[18px]',
  };
  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[#172554] font-semibold text-white ring-2 ring-[#2563EB]/20 ${sizes[size]} ${className}`}
    >
      {initials}
    </div>
  );
};

// --- MODAL ---
export const Modal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ isOpen, onClose, title, subtitle, maxWidth = 'max-w-[580px]', children }) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0B1120]/55 backdrop-blur-[2px] animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} max-h-[92vh] sm:max-h-[88vh] flex flex-col rounded-t-[16px] sm:rounded-[14px] border border-[var(--border-color)] bg-[var(--bg-card)] shadow-[var(--shadow-lg)] animate-slide-up overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-color)] px-5 py-4 shrink-0">
          <div>
            <h2 className="text-[16px] font-semibold text-[var(--text-primary)] leading-snug">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)]">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-[8px] p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
};

// --- EMPTY STATE ---
export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon, title, description, actionLabel, onAction }) => (
  <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[var(--border-color)] bg-[var(--bg-card)]/60 px-6 py-12 text-center">
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[12px] bg-[var(--primary-light)] text-[#2563EB]">
      {icon}
    </div>
    <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">{title}</h3>
    <p className="mt-1 max-w-sm text-[13px] text-[var(--text-secondary)]">{description}</p>
    {actionLabel && onAction && (
      <Button variant="primary" size="sm" onClick={onAction} className="mt-4">
        {actionLabel}
        <ChevronRight className="h-3.5 w-3.5" />
      </Button>
    )}
  </div>
);

// --- TOAST CONTAINER ---
export const ToastContainer: React.FC<{
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;
  const iconMap = {
    success: <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />,
    info: <Info className="h-4 w-4 text-[#3B82F6] shrink-0" />,
    warning: <AlertCircle className="h-4 w-4 text-[#F59E0B] shrink-0" />,
    danger: <AlertCircle className="h-4 w-4 text-[#EF4444] shrink-0" />,
  };
  return (
    <div className="fixed bottom-20 lg:bottom-5 right-4 z-[60] flex flex-col gap-2 max-w-[340px] w-[calc(100%-2rem)] sm:w-auto pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2.5 rounded-[10px] border border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-2.5 shadow-[var(--shadow-md)] animate-slide-in-right"
        >
          {iconMap[toast.type]}
          <span className="text-[13px] font-medium text-[var(--text-primary)] flex-1">
            {toast.message}
          </span>
          <button
            onClick={() => onDismiss(toast.id)}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5 rounded"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

// --- CUSTOM TASK CHECKBOX ---
export const TaskCheckbox: React.FC<{
  checked: boolean;
  priority?: TaskPriority;
  onClick: (e: React.MouseEvent) => void;
  size?: 'sm' | 'md';
}> = ({ checked, priority = 'medium', onClick, size = 'md' }) => {
  const borderColors: Record<TaskPriority, string> = {
    urgent: '#EF4444',
    high: '#F59E0B',
    medium: '#2563EB',
    low: '#94A3B8',
  };
  const dim = size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={checked ? 'Mark incomplete' : 'Mark complete'}
      className={`${dim} shrink-0 rounded-full flex items-center justify-center transition-all duration-150 ${
        checked
          ? 'bg-[#16A34A] border-[#16A34A] text-white'
          : 'bg-transparent border-[1.75px] hover:bg-[var(--bg-elevated)]'
      }`}
      style={checked ? undefined : { borderColor: borderColors[priority] }}
    >
      {checked && (
        <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
          <path
            d="M2.5 6.2L5 8.7L9.5 3.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
};
