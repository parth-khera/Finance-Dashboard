import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function Card({ className, children, hover = false, ...props }) {
  return (
    <div className={cn('card p-5', hover && 'card-hover cursor-default', className)} {...props}>
      {children}
    </div>
  );
}

export function Badge({ children, variant = 'default', className }) {
  const variants = {
    default:  'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
    income:   'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400',
    expense:  'bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400',
    indigo:   'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400',
  };
  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  );
}

export function Button({ children, variant = 'primary', size = 'md', className, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-150 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary:  'bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white shadow-sm shadow-indigo-500/20',
    ghost:    'hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400',
    outline:  'border border-base bg-surface hover:bg-surface-2 text-base',
    danger:   'bg-red-600 hover:bg-red-500 text-white shadow-sm shadow-red-500/20',
  };
  const sizes = {
    sm: 'text-xs px-3 py-1.5',
    md: 'text-sm px-4 py-2',
    lg: 'text-sm px-5 py-2.5',
  };
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
}

export function Divider({ className }) {
  return <div className={cn('h-px bg-zinc-100 dark:bg-zinc-800', className)} />;
}
