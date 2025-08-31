import React from 'react';
import { cn } from '@/lib/utils';

export interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  className?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  disabled?: boolean;
}

const Slider: React.FC<SliderProps> = ({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  className,
  showValue = true,
  formatValue = (val) => val.toString(),
  disabled = false,
}) => {
  const sliderId = React.useId();
  const percentage = ((value - min) / (max - min)) * 100;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(e.target.value);
    onChange(newValue);
  };

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label
          htmlFor={sliderId}
          className="block text-sm font-medium text-got-text mb-3"
        >
          {label}
          {showValue && (
            <span className="ml-2 text-got-gold font-semibold">
              {formatValue(value)}
            </span>
          )}
        </label>
      )}
      
      <div className="relative">
        {/* Track */}
        <div className="h-2 bg-got-surface rounded-full border border-got-border">
          {/* Progress */}
          <div
            className="h-full bg-gradient-to-r from-got-gold to-got-warning rounded-full transition-all duration-200"
            style={{ width: `${percentage}%` }}
          />
        </div>
        
        {/* Input */}
        <input
          id={sliderId}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleChange}
          disabled={disabled}
          className={cn(
            'absolute top-0 w-full h-2 appearance-none bg-transparent cursor-pointer',
            'slider-thumb:appearance-none slider-thumb:w-6 slider-thumb:h-6 slider-thumb:rounded-full',
            'slider-thumb:bg-got-gold slider-thumb:border-2 slider-thumb:border-got-bg',
            'slider-thumb:shadow-lg slider-thumb:cursor-pointer',
            'slider-thumb:hover:scale-110 slider-thumb:transition-transform',
            'focus:outline-none focus:ring-2 focus:ring-got-gold focus:ring-offset-2',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'disabled:slider-thumb:cursor-not-allowed disabled:slider-thumb:hover:scale-100'
          )}
          style={{
            background: 'transparent',
          }}
        />
      </div>
      
      {/* Min/Max labels */}
      <div className="flex justify-between text-xs text-got-text-secondary mt-2">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>
    </div>
  );
};

Slider.displayName = 'Slider';

export { Slider };