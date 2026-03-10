import React, { useState } from 'react';
import { Plus, Search, Sparkles, Bot, SlidersHorizontal } from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { Agent, AgentTask } from '../../types';
import { AgentCard } from './AgentCard';
import { AgentEditor } from './AgentEditor';
import { EmptyState } from '../shared/EmptyState';

const FILTERS: { label: string; value: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Favorites', value: 'favorites' },
  { label: 'Standard', value: 'standard' },
  { label: 'Custom', value: 'custom' },
];

export const AgentsTab: React.FC = () => {
  const {
    agents,
    createAgent,
    updateAgent,
    deleteAgent,
    duplicateAgent,
    createNewChat,
    updateChat,
    chats,
    setActiveTab,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingAgent, setEditingAgent] = useState<Agent | undefined>(undefined);
  const [isCreating, setIsCreating] = useState(false);

  const filtered = agents.filter((a) => {
    const matchesSearch =
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && a.isActive) ||
      (filter === 'favorites' && a.isFavorite) ||
      (filter === 'standard' && a.category === 'standard') ||
      (filter === 'custom' && a.category === 'custom');

    return matchesSearch && matchesFilter;
  });

  const handleSaveAgent = (data: Partial<Agent>) => {
    if (editingAgent) {
      updateAgent(editingAgent.id, data);
    } else {
      createAgent({
        name: data.name ?? 'New Agent',
        description: data.description ?? '',
        systemPrompt: data.systemPrompt ?? '',
        task: (data.task as AgentTask) ?? 'general',
        modelId: data.modelId ?? 'claude-sonnet-4-6',
        tools: data.tools ?? [],
        temperature: data.temperature ?? 0.7,
        color: data.color ?? '#7C9CFF',
        icon: 'Sparkles',
        isActive: true,
        isFavorite: false,
        category: 'custom',
        responseStyle: data.responseStyle ?? 'balanced',
        memoryBehavior: data.memoryBehavior ?? 'session',
        lastUsed: undefined,
      });
    }
    setEditingAgent(undefined);
    setIsCreating(false);
  };

  const handleStartChat = (agent: Agent) => {
    createNewChat();
    // update the chat with the agent
    setTimeout(() => {
      const newChats = useAppStore.getState().chats;
      const newest = newChats[0];
      if (newest) {
        updateChat(newest.id, { agentId: agent.id });
      }
      setActiveTab('chat');
    }, 50);
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Toolbar */}
      <div
        style={{
          padding: '1rem 1.5rem',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
          borderBottom: '1px solid var(--color-border)',
          flexShrink: 0,
        }}
      >
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
          <Search
            size={13}
            style={{
              position: 'absolute',
              left: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--color-text-muted)',
              pointerEvents: 'none',
            }}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search agents..."
            style={{
              width: '100%',
              padding: '7px 12px 7px 30px',
              background: 'var(--color-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text-primary)',
              fontSize: '13px',
              fontFamily: 'inherit',
              outline: 'none',
              transition: 'border-color var(--transition-fast)',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
          />
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '4px' }}>
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              style={{
                padding: '5px 12px',
                background: filter === f.value ? 'var(--color-surface-active)' : 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                color:
                  filter === f.value
                    ? 'var(--color-text-primary)'
                    : 'var(--color-text-muted)',
                fontSize: '12px',
                fontFamily: 'inherit',
                fontWeight: filter === f.value ? 500 : 400,
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
          {filtered.length} agent{filtered.length !== 1 ? 's' : ''}
        </span>

        <button
          onClick={() => setIsCreating(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            background: 'var(--color-accent)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: '#0B0B0C',
            fontSize: '13px',
            fontWeight: 600,
            fontFamily: 'inherit',
            transition: 'opacity var(--transition-fast)',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
        >
          <Plus size={13} />
          New Agent
        </button>
      </div>

      {/* Agent Grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bot size={22} />}
            title={searchQuery ? 'No agents found' : 'No agents yet'}
            description={
              searchQuery
                ? `No agents match "${searchQuery}"`
                : 'Create your first agent to get started.'
            }
            action={
              !searchQuery ? (
                <button
                  onClick={() => setIsCreating(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '8px 16px',
                    background: 'var(--color-accent)',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    color: '#0B0B0C',
                    fontSize: '13px',
                    fontWeight: 600,
                    fontFamily: 'inherit',
                  }}
                >
                  <Plus size={13} />
                  Create Agent
                </button>
              ) : undefined
            }
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '12px',
            }}
          >
            {filtered.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onEdit={setEditingAgent}
                onDuplicate={duplicateAgent}
                onDelete={deleteAgent}
                onToggleActive={(id) =>
                  updateAgent(id, {
                    isActive: !agents.find((a) => a.id === id)?.isActive,
                  })
                }
                onToggleFavorite={(id) =>
                  updateAgent(id, {
                    isFavorite: !agents.find((a) => a.id === id)?.isFavorite,
                  })
                }
                onStartChat={handleStartChat}
              />
            ))}
          </div>
        )}

        {/* Templates section */}
        {filter === 'all' && !searchQuery && (
          <div style={{ marginTop: '2rem' }}>
            <div
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                marginBottom: '12px',
              }}
            >
              Recommended Templates
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {[
                { name: 'Data Analyst', icon: '📊', task: 'analysis' },
                { name: 'UX Reviewer', icon: '🎨', task: 'design' },
                { name: 'Tech Writer', icon: '📝', task: 'writing' },
                { name: 'DevOps Agent', icon: '⚙️', task: 'automation' },
              ].map((tmpl) => (
                <button
                  key={tmpl.name}
                  onClick={() => setIsCreating(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 14px',
                    background: 'var(--color-elevated)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    cursor: 'pointer',
                    color: 'var(--color-text-secondary)',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    transition: 'all var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--color-surface-active)';
                    e.currentTarget.style.borderColor = 'var(--color-border-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--color-elevated)';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <span>{tmpl.icon}</span>
                  {tmpl.name}
                  <Plus size={11} style={{ color: 'var(--color-text-muted)' }} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Editor Modal */}
      <AgentEditor
        agent={editingAgent}
        isOpen={isCreating || !!editingAgent}
        onClose={() => {
          setEditingAgent(undefined);
          setIsCreating(false);
        }}
        onSave={handleSaveAgent}
      />
    </div>
  );
};
