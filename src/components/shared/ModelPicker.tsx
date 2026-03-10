import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Zap, Brain, Code, Sparkles } from 'lucide-react';
import { MODELS } from '../../data/mockData';
import { ModelId } from '../../types';
import { Badge } from './Badge';

interface ModelPickerProps {
  value: ModelId;
  onChange: (modelId: ModelId) => void;
  compact?: boolean;
}

const badgeIconMap: Record<string, React.ReactNode> = {
  fast: <Zap size={10} />,
  powerful: <Brain size={10} />,
  coding: <Code size={10} />,
  reasoning: <Sparkles size={10} />,
};

const providerColor: Record<string, string> = {
  anthropic: '#D97757',
  openai: '#74AA9C',
  google: '#4285F4',
};

export const ModelPicker: React.FC<ModelPickerProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedModel = MODELS.find((m) => m.id === value) ?? MODELS[0];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        onClick={() => setIsOpen((v) => !v)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: compact ? '4px 8px' : '5px 10px',
          background: 'var(--color-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          cursor: 'pointer',
          color: 'var(--color-text-primary)',
          fontSize: compact ? '12px' : '13px',
          fontFamily: 'inherit',
          fontWeight: 500,
          transition: 'all var(--transition-fast)',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-border-hover)';
          e.currentTarget.style.background = 'var(--color-surface-active)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.background = 'var(--color-elevated)';
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            background: providerColor[selectedModel.provider] ?? '#666',
            flexShrink: 0,
          }}
        />
        {selectedModel.name}
        <ChevronDown size={12} style={{ color: 'var(--color-text-muted)', marginLeft: 2 }} />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: 0,
            background: 'var(--color-panel)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-lg)',
            zIndex: 100,
            minWidth: '260px',
            overflow: 'hidden',
            animation: 'fadeIn 150ms both',
          }}
        >
          {MODELS.map((model) => (
            <button
              key={model.id}
              onClick={() => {
                onChange(model.id);
                setIsOpen(false);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '9px 12px',
                background:
                  model.id === value ? 'var(--color-surface-active)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'background var(--transition-fast)',
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => {
                if (model.id !== value)
                  e.currentTarget.style.background = 'var(--color-surface-hover)';
              }}
              onMouseLeave={(e) => {
                if (model.id !== value)
                  e.currentTarget.style.background = 'transparent';
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: providerColor[model.provider] ?? '#666',
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: 'var(--color-text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  {model.name}
                  {model.badge && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        fontSize: '10px',
                        padding: '1px 5px',
                        borderRadius: 'var(--radius-full)',
                        background: 'var(--color-accent-dim)',
                        color: 'var(--color-accent)',
                        border: '1px solid rgba(124,156,255,0.15)',
                      }}
                    >
                      {badgeIconMap[model.badge]}
                      {model.badge}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '1px' }}>
                  {model.description}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
