import React from 'react';
import {
  Sparkles,
  Code2,
  BookOpen,
  PenTool,
  Map,
  BarChart2,
  Palette,
  Zap,
  Lightbulb,
  Bug,
  MoreHorizontal,
  Edit3,
  Copy,
  Trash2,
  Star,
  Power,
} from 'lucide-react';
import { Agent } from '../../types';
import { Badge } from '../shared/Badge';
import { MODELS } from '../../data/mockData';
import { formatDistanceToNow } from 'date-fns';

const TASK_ICONS: Record<string, React.ReactNode> = {
  general: <Sparkles size={16} />,
  coding: <Code2 size={16} />,
  research: <BookOpen size={16} />,
  writing: <PenTool size={16} />,
  planning: <Map size={16} />,
  analysis: <BarChart2 size={16} />,
  design: <Palette size={16} />,
  automation: <Zap size={16} />,
  brainstorming: <Lightbulb size={16} />,
  debugging: <Bug size={16} />,
};

interface AgentCardProps {
  agent: Agent;
  onEdit: (agent: Agent) => void;
  onDuplicate: (agentId: string) => void;
  onDelete: (agentId: string) => void;
  onToggleActive: (agentId: string) => void;
  onToggleFavorite: (agentId: string) => void;
  onStartChat: (agent: Agent) => void;
}

export const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
  onToggleFavorite,
  onStartChat,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const model = MODELS.find((m) => m.id === agent.modelId);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        background: 'var(--color-elevated)',
        border: `1px solid ${isHovered ? 'var(--color-border-hover)' : 'var(--color-border)'}`,
        borderRadius: 'var(--radius-xl)',
        padding: '1.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        transition: 'all var(--transition-base)',
        opacity: agent.isActive ? 1 : 0.6,
        cursor: 'default',
        position: 'relative',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
        {/* Avatar */}
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 'var(--radius-lg)',
            background: `${agent.color}18`,
            border: `1px solid ${agent.color}30`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: agent.color,
            flexShrink: 0,
          }}
        >
          {TASK_ICONS[agent.task]}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: 'var(--color-text-primary)',
              }}
            >
              {agent.name}
            </span>
            {agent.isFavorite && (
              <Star size={12} fill="var(--color-warning)" color="var(--color-warning)" />
            )}
            {!agent.isActive && (
              <Badge variant="muted">Inactive</Badge>
            )}
          </div>
          <p
            className="truncate"
            style={{
              fontSize: '12px',
              color: 'var(--color-text-muted)',
              marginTop: '2px',
            }}
          >
            {agent.description}
          </p>
        </div>

        {/* Menu */}
        <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            style={{
              width: 28,
              height: 28,
              background: menuOpen ? 'var(--color-surface-active)' : 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-muted)',
              transition: 'all var(--transition-fast)',
              opacity: isHovered || menuOpen ? 1 : 0,
            }}
          >
            <MoreHorizontal size={13} />
          </button>

          {menuOpen && (
            <div
              style={{
                position: 'absolute',
                top: 'calc(100% + 4px)',
                right: 0,
                background: 'var(--color-panel)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 50,
                overflow: 'hidden',
                minWidth: '160px',
                animation: 'fadeIn 150ms both',
              }}
            >
              {[
                { icon: <Edit3 size={12} />, label: 'Edit', action: () => { onEdit(agent); setMenuOpen(false); } },
                { icon: <Copy size={12} />, label: 'Duplicate', action: () => { onDuplicate(agent.id); setMenuOpen(false); } },
                { icon: <Star size={12} />, label: agent.isFavorite ? 'Unfavorite' : 'Favorite', action: () => { onToggleFavorite(agent.id); setMenuOpen(false); } },
                { icon: <Power size={12} />, label: agent.isActive ? 'Deactivate' : 'Activate', action: () => { onToggleActive(agent.id); setMenuOpen(false); } },
                { icon: <Trash2 size={12} />, label: 'Delete', danger: true, action: () => { onDelete(agent.id); setMenuOpen(false); } },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={item.action}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: (item as {danger?: boolean}).danger ? 'var(--color-error)' : 'var(--color-text-secondary)',
                    fontSize: '12.5px',
                    fontFamily: 'inherit',
                    textAlign: 'left',
                    transition: 'background var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = (item as {danger?: boolean}).danger
                      ? 'rgba(239,68,68,0.08)'
                      : 'var(--color-surface-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tags */}
      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
        <Badge variant="muted">{agent.task}</Badge>
        <Badge variant="default">{model?.name ?? agent.modelId}</Badge>
        {agent.tools.slice(0, 2).map((tool) => (
          <Badge key={tool} variant="muted">{tool.replace('_', ' ')}</Badge>
        ))}
        {agent.tools.length > 2 && (
          <Badge variant="muted">+{agent.tools.length - 2}</Badge>
        )}
      </div>

      {/* Stats */}
      <div
        style={{
          display: 'flex',
          gap: '12px',
          paddingTop: '8px',
          borderTop: '1px solid var(--color-border)',
        }}
      >
        <div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-text-primary)' }}>
            {agent.usageCount}
          </div>
          <div style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>uses</div>
        </div>
        {agent.lastUsed && (
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
              {formatDistanceToNow(new Date(agent.lastUsed), { addSuffix: true })}
            </div>
            <div style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>last used</div>
          </div>
        )}
        <div style={{ flex: 1 }} />
        <button
          onClick={() => onStartChat(agent)}
          style={{
            padding: '5px 12px',
            background: 'var(--color-accent-dim)',
            border: '1px solid rgba(124,156,255,0.2)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: 'var(--color-accent)',
            fontSize: '12px',
            fontWeight: 500,
            fontFamily: 'inherit',
            transition: 'all var(--transition-fast)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--color-accent-hover)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'var(--color-accent-dim)';
          }}
        >
          Chat
        </button>
      </div>
    </div>
  );
};
