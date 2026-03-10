import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useAppStore } from '../../store/appStore';

export const ToastContainer: React.FC = () => {
  const { notifications, removeNotification } = useAppStore();

  const iconMap = {
    success: <CheckCircle2 size={15} color="var(--color-success)" />,
    error: <AlertCircle size={15} color="var(--color-error)" />,
    info: <Info size={15} color="var(--color-accent)" />,
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '1.5rem',
        right: '1.5rem',
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        pointerEvents: 'none',
      }}
    >
      {notifications.map((n) => (
        <div
          key={n.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 14px',
            background: 'var(--color-elevated)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-md)',
            animation: 'fadeIn 200ms both',
            pointerEvents: 'all',
            minWidth: '240px',
            maxWidth: '360px',
          }}
        >
          {iconMap[n.type]}
          <span
            style={{
              flex: 1,
              fontSize: '13px',
              color: 'var(--color-text-primary)',
              lineHeight: 1.4,
            }}
          >
            {n.message}
          </span>
          <button
            onClick={() => removeNotification(n.id)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-muted)',
              padding: '2px',
              display: 'flex',
            }}
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  );
};
