import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Square,
  Paperclip,
  Globe,
  Bot,
  ChevronDown,
  Sparkles,
  Code2,
  BookOpen,
  PenTool,
  Map,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { ModelPicker } from '../shared/ModelPicker';
import { ModelId, AgentTask } from '../../types';

interface ChatComposerProps {
  chatId: string;
  onSend: (content: string) => void;
  modelId: ModelId;
  onModelChange: (modelId: ModelId) => void;
  isGenerating?: boolean;
  onStop?: () => void;
}

const QUICK_PROMPTS = [
  'Build a landing page',
  'Summarize my notes',
  'Plan a product roadmap',
  'Debug this code',
  'Write a blog post',
  'Analyze this data',
];

const agentIconMap: Record<AgentTask, React.ReactNode> = {
  general: <Sparkles size={13} />,
  coding: <Code2 size={13} />,
  research: <Globe size={13} />,
  writing: <PenTool size={13} />,
  planning: <Map size={13} />,
  analysis: <BookOpen size={13} />,
  design: <PenTool size={13} />,
  automation: <Code2 size={13} />,
  brainstorming: <Sparkles size={13} />,
  debugging: <Code2 size={13} />,
};

export const ChatComposer: React.FC<ChatComposerProps> = ({
  chatId,
  onSend,
  modelId,
  onModelChange,
  isGenerating,
  onStop,
}) => {
  const [value, setValue] = useState('');
  const [isAgentOpen, setIsAgentOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const agentRef = useRef<HTMLDivElement>(null);
  const { agents, chats, updateChat, settings } = useAppStore();

  const chat = chats.find((c) => c.id === chatId);
  const selectedAgent = agents.find((a) => a.id === chat?.agentId);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (agentRef.current && !agentRef.current.contains(e.target as Node)) {
        setIsAgentOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  };

  const handleSend = () => {
    if (!value.trim() || isGenerating) return;
    onSend(value.trim());
    setValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      style={{
        padding: '0 1.5rem 1.5rem',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          background: 'var(--color-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          transition: 'border-color var(--transition-fast)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
        }}
        onFocusCapture={(e) =>
          (e.currentTarget.style.borderColor = 'rgba(124,156,255,0.3)')
        }
        onBlurCapture={(e) =>
          (e.currentTarget.style.borderColor = 'var(--color-border)')
        }
      >
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            adjustHeight();
          }}
          onKeyDown={handleKeyDown}
          placeholder="Message Kayo... (Enter to send, Shift+Enter for new line)"
          rows={1}
          style={{
            width: '100%',
            padding: '14px 16px 10px',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--color-text-primary)',
            fontSize: '14.5px',
            fontFamily: 'inherit',
            lineHeight: 1.6,
            resize: 'none',
            minHeight: '48px',
            maxHeight: '200px',
          }}
        />

        {/* Toolbar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 10px',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          {/* Model Picker */}
          <ModelPicker
            value={modelId}
            onChange={onModelChange}
            compact
          />

          {/* Agent Picker */}
          <div ref={agentRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setIsAgentOpen((v) => !v)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 8px',
                background: selectedAgent ? 'var(--color-accent-dim)' : 'var(--color-elevated)',
                border: `1px solid ${selectedAgent ? 'rgba(124,156,255,0.2)' : 'var(--color-border)'}`,
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                color: selectedAgent ? 'var(--color-accent)' : 'var(--color-text-muted)',
                fontSize: '12px',
                fontFamily: 'inherit',
                fontWeight: 500,
                transition: 'all var(--transition-fast)',
              }}
            >
              <Bot size={12} />
              {selectedAgent ? selectedAgent.name : 'Agent'}
              <ChevronDown size={10} />
            </button>

            {isAgentOpen && (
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
                  minWidth: '200px',
                  overflow: 'hidden',
                  animation: 'fadeIn 150ms both',
                }}
              >
                <button
                  onClick={() => {
                    updateChat(chatId, { agentId: undefined });
                    setIsAgentOpen(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    background: !selectedAgent ? 'var(--color-surface-active)' : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--color-text-secondary)',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                    textAlign: 'left',
                  }}
                >
                  <Bot size={13} />
                  No Agent
                </button>
                {agents.filter((a) => a.isActive).map((agent) => (
                  <button
                    key={agent.id}
                    onClick={() => {
                      updateChat(chatId, { agentId: agent.id });
                      setIsAgentOpen(false);
                    }}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 12px',
                      background:
                        chat?.agentId === agent.id
                          ? 'var(--color-surface-active)'
                          : 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--color-text-secondary)',
                      fontSize: '13px',
                      fontFamily: 'inherit',
                      textAlign: 'left',
                      transition: 'background var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => {
                      if (chat?.agentId !== agent.id)
                        e.currentTarget.style.background = 'var(--color-surface-hover)';
                    }}
                    onMouseLeave={(e) => {
                      if (chat?.agentId !== agent.id)
                        e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    <span style={{ color: agent.color }}>
                      {agentIconMap[agent.task]}
                    </span>
                    <div>
                      <div style={{ fontWeight: 500, color: 'var(--color-text-primary)' }}>
                        {agent.name}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginTop: '1px' }}>
                        {agent.description.slice(0, 40)}...
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Attach */}
          <button
            title="Attach file"
            style={{
              padding: '4px 8px',
              background: 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              color: 'var(--color-text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '12px',
              fontFamily: 'inherit',
              transition: 'all var(--transition-fast)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--color-text-secondary)';
              e.currentTarget.style.borderColor = 'var(--color-border-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--color-text-muted)';
              e.currentTarget.style.borderColor = 'var(--color-border)';
            }}
          >
            <Paperclip size={12} />
          </button>

          <div style={{ flex: 1 }} />

          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
            {value.length > 0 && `${value.length} chars`}
          </span>

          {/* Send / Stop */}
          {isGenerating ? (
            <button
              onClick={onStop}
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-md)',
                background: 'rgba(239,68,68,0.12)',
                border: '1px solid rgba(239,68,68,0.2)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-error)',
                transition: 'all var(--transition-fast)',
                flexShrink: 0,
              }}
            >
              <Square size={13} />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!value.trim()}
              style={{
                width: 32,
                height: 32,
                borderRadius: 'var(--radius-md)',
                background: value.trim() ? 'var(--color-accent)' : 'var(--color-elevated)',
                border: '1px solid transparent',
                cursor: value.trim() ? 'pointer' : 'not-allowed',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: value.trim() ? '#0B0B0C' : 'var(--color-text-muted)',
                transition: 'all var(--transition-fast)',
                flexShrink: 0,
              }}
            >
              <Send size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
