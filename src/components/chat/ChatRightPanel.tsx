import React from 'react';
import { Bot, Cpu, Hash, Clock, Tag, Star, Pin } from 'lucide-react';
import { Chat } from '../../types';
import { useAppStore } from '../../store/appStore';
import { MODELS } from '../../data/mockData';
import { Badge } from '../shared/Badge';
import { formatDistanceToNow } from 'date-fns';

interface ChatRightPanelProps {
  chat: Chat;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div style={{ marginBottom: '1.5rem' }}>
    <div
      style={{
        fontSize: '10.5px',
        fontWeight: 600,
        color: 'var(--color-text-muted)',
        letterSpacing: '0.07em',
        textTransform: 'uppercase',
        marginBottom: '8px',
      }}
    >
      {title}
    </div>
    {children}
  </div>
);

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({
  icon,
  label,
  value,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '6px 0',
      borderBottom: '1px solid var(--color-border)',
    }}
  >
    <span style={{ color: 'var(--color-text-muted)', flexShrink: 0 }}>{icon}</span>
    <span style={{ flex: 1, fontSize: '12px', color: 'var(--color-text-muted)' }}>{label}</span>
    <span
      style={{
        fontSize: '12px',
        color: 'var(--color-text-secondary)',
        fontWeight: 500,
        textAlign: 'right',
      }}
      className="truncate"
    >
      {value}
    </span>
  </div>
);

export const ChatRightPanel: React.FC<ChatRightPanelProps> = ({ chat }) => {
  const { agents, updateChat } = useAppStore();
  const model = MODELS.find((m) => m.id === chat.modelId);
  const agent = agents.find((a) => a.id === chat.agentId);

  return (
    <aside
      style={{
        width: '220px',
        flexShrink: 0,
        borderLeft: '1px solid var(--color-border)',
        padding: '1.25rem',
        overflowY: 'auto',
        background: 'var(--color-panel)',
        animation: 'slideInRight 200ms both',
      }}
    >
      <Section title="Session">
        <InfoRow
          icon={<Cpu size={12} />}
          label="Model"
          value={model?.name ?? chat.modelId}
        />
        {agent && (
          <InfoRow
            icon={<Bot size={12} />}
            label="Agent"
            value={agent.name}
          />
        )}
        {chat.tokenCount !== undefined && (
          <InfoRow
            icon={<Hash size={12} />}
            label="Tokens"
            value={chat.tokenCount.toLocaleString()}
          />
        )}
        <InfoRow
          icon={<Clock size={12} />}
          label="Updated"
          value={formatDistanceToNow(new Date(chat.updatedAt), { addSuffix: true })}
        />
        <InfoRow
          icon={<Hash size={12} />}
          label="Messages"
          value={`${chat.messages.length}`}
        />
      </Section>

      {/* Tags */}
      {chat.tags.length > 0 && (
        <Section title="Tags">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {chat.tags.map((tag) => (
              <Badge key={tag} variant="muted">
                <Tag size={9} style={{ marginRight: 2 }} />
                {tag}
              </Badge>
            ))}
          </div>
        </Section>
      )}

      {/* Quick Actions */}
      <Section title="Actions">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {[
            {
              icon: <Star size={12} />,
              label: chat.isFavorite ? 'Unfavorite' : 'Favorite',
              action: () => updateChat(chat.id, { isFavorite: !chat.isFavorite }),
              active: chat.isFavorite,
            },
            {
              icon: <Pin size={12} />,
              label: chat.isPinned ? 'Unpin' : 'Pin',
              action: () => updateChat(chat.id, { isPinned: !chat.isPinned }),
              active: chat.isPinned,
            },
          ].map((action) => (
            <button
              key={action.label}
              onClick={action.action}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 8px',
                background: action.active ? 'var(--color-surface-active)' : 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                color: action.active ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                fontSize: '12px',
                fontFamily: 'inherit',
                transition: 'all var(--transition-fast)',
                width: '100%',
                textAlign: 'left',
              }}
              onMouseEnter={(e) => {
                if (!action.active)
                  e.currentTarget.style.background = 'var(--color-surface-hover)';
              }}
              onMouseLeave={(e) => {
                if (!action.active)
                  e.currentTarget.style.background = 'transparent';
              }}
            >
              {action.icon}
              {action.label}
            </button>
          ))}
        </div>
      </Section>

      {/* Agent info */}
      {agent && (
        <Section title="Agent Details">
          <div
            style={{
              padding: '10px',
              background: 'var(--color-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '6px',
              }}
            >
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: agent.color,
                  flexShrink: 0,
                }}
              />
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                {agent.name}
              </span>
            </div>
            <p style={{ fontSize: '11px', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
              {agent.description}
            </p>
            <div style={{ marginTop: '6px', display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
              <Badge variant="muted">{agent.task}</Badge>
              <Badge variant="muted">{agent.responseStyle}</Badge>
            </div>
          </div>
        </Section>
      )}
    </aside>
  );
};
