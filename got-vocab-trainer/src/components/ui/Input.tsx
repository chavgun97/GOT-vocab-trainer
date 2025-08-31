import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: 'default' | 'ghost';
  error?: string;
  label?: string;
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, variant = 'default', type = 'text', error, label, icon, ...props }, ref) => {
    const baseClasses = 'w-full transition-all duration-200 focus:outline-none';
    
    const variants = {
      default: 'got-input',
      ghost: 'bg-transparent border-0 border-b border-got-border focus:border-got-gold px-0 py-2 rounded-none',
    };

    const inputId = React.useId();

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-got-text mb-2"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-got-text-secondary">
              {icon}
            </div>
          )}
          <input
            id={inputId}
            type={type}
            className={cn(
              baseClasses,
              variants[variant],
              icon && 'pl-10',
              error && 'border-got-error focus:border-got-error focus:ring-got-error',
              className
            )}
            ref={ref}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-2 text-sm text-got-error">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export { Input };