import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const variantStyles: Record<string, string> = {
  primary: `
    background: var(--color-accent);
    color: #0B0B0C;
    font-weight: 600;
    border: 1px solid transparent;
  `,
  secondary: `
    background: var(--color-elevated);
    color: var(--color-text-primary);
    border: 1px solid var(--color-border);
  `,
  ghost: `
    background: transparent;
    color: var(--color-text-secondary);
    border: 1px solid transparent;
  `,
  danger: `
    background: rgba(239, 68, 68, 0.12);
    color: var(--color-error);
    border: 1px solid rgba(239, 68, 68, 0.2);
  `,
  outline: `
    background: transparent;
    color: var(--color-text-primary);
    border: 1px solid var(--color-border);
  `,
};

const sizeStyles: Record<string, string> = {
  xs: 'padding: 3px 8px; font-size: 11px; border-radius: var(--radius-sm);',
  sm: 'padding: 5px 12px; font-size: 12px; border-radius: var(--radius-md);',
  md: 'padding: 7px 14px; font-size: 13px; border-radius: var(--radius-md);',
  lg: 'padding: 10px 20px; font-size: 14px; border-radius: var(--radius-lg);',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      style,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
          transition: 'all var(--transition-fast)',
          fontFamily: 'inherit',
          fontWeight: 500,
          lineHeight: 1,
          whiteSpace: 'nowrap',
          userSelect: 'none',
          flexShrink: 0,
          ...style,
        }}
        {...props}
      >
        {isLoading ? (
          <Loader2 size={12} style={{ animation: 'spin 1s linear infinite' }} />
        ) : (
          leftIcon
        )}
        {children}
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
