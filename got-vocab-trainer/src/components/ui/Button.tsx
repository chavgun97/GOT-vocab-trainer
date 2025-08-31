import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading = false, disabled, children, ...props }, ref) => {
    const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variants = {
      primary: 'bg-got-gold text-got-bg hover:bg-opacity-90 hover:scale-105 focus:ring-got-gold glow-gold',
      secondary: 'bg-got-surface text-got-text border border-got-border hover:border-got-gold hover:text-got-gold focus:ring-got-gold',
      success: 'bg-got-success text-white hover:bg-opacity-90 focus:ring-got-success',
      warning: 'bg-got-warning text-got-bg hover:bg-opacity-90 focus:ring-got-warning',
      error: 'bg-got-error text-white hover:bg-opacity-90 focus:ring-got-error',
      ghost: 'text-got-text hover:text-got-gold hover:bg-got-surface focus:ring-got-gold',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };

    return (
      <button
        className={cn(
          baseClasses,
          variants[variant],
          sizes[size],
          loading && 'cursor-wait',
          className
        )}
        disabled={disabled || loading}
        ref={ref}
        {...props}
      >
        {loading && (
          <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };