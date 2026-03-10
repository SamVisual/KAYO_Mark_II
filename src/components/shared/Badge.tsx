import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error' | 'muted';
  size?: 'sm' | 'md';
  dot?: boolean;
}

const variantMap: Record<string, { bg: string; color: string; border: string }> = {
  default: {
    bg: 'var(--color-elevated)',
    color: 'var(--color-text-secondary)',
    border: 'var(--color-border)',
  },
  accent: {
    bg: 'var(--color-accent-dim)',
    color: 'var(--color-accent)',
    border: 'rgba(124, 156, 255, 0.2)',
  },
  success: {
    bg: 'rgba(16, 185, 129, 0.1)',
    color: 'var(--color-success)',
    border: 'rgba(16, 185, 129, 0.2)',
  },
  warning: {
    bg: 'rgba(245, 158, 11, 0.1)',
    color: 'var(--color-warning)',
    border: 'rgba(245, 158, 11, 0.2)',
  },
  error: {
    bg: 'rgba(239, 68, 68, 0.1)',
    color: 'var(--color-error)',
    border: 'rgba(239, 68, 68, 0.2)',
  },
  muted: {
    bg: 'rgba(255,255,255,0.04)',
    color: 'var(--color-text-muted)',
    border: 'transparent',
  },
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
  dot,
}) => {
  const v = variantMap[variant];
  const padding = size === 'sm' ? '2px 7px' : '3px 10px';
  const fontSize = size === 'sm' ? '11px' : '12px';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding,
        fontSize,
        fontWeight: 500,
        borderRadius: 'var(--radius-full)',
        background: v.bg,
        color: v.color,
        border: `1px solid ${v.border}`,
        lineHeight: 1.4,
        whiteSpace: 'nowrap',
      }}
    >
      {dot && (
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: '50%',
            background: v.color,
            flexShrink: 0,
          }}
        />
      )}
      {children}
    </span>
  );
};
