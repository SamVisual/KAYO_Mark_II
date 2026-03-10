import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  ArrowDown,
  Sparkles,
  Code2,
  FileText,
  Lightbulb,
  BarChart2,
  MessageSquare,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { ChatMessage } from './ChatMessage';
import { ChatComposer } from './ChatComposer';
import { ChatRightPanel } from './ChatRightPanel';
import { EmptyState } from '../shared/EmptyState';

const SUGGESTION_CARDS = [
  { icon: <Code2 size={18} />, label: 'Build a landing page', color: '#10B981' },
  { icon: <FileText size={18} />, label: 'Summarize my notes', color: '#7C9CFF' },
  { icon: <BarChart2 size={18} />, label: 'Analyze this dataset', color: '#F59E0B' },
  { icon: <Lightbulb size={18} />, label: 'Brainstorm product ideas', color: '#EC4899' },
  { icon: <Code2 size={18} />, label: 'Debug my code', color: '#8B5CF6' },
  { icon: <MessageSquare size={18} />, label: 'Plan a project roadmap', color: '#06B6D4' },
];

export const ChatTab: React.FC = () => {
  const {
    chats,
    activeChatId,
    createNewChat,
    sendMessage,
    stopGeneration,
    isGenerating,
    updateChat,
    isRightPanelOpen,
  } = useAppStore();

  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const activeChat = chats.find((c) => c.id === activeChatId);

  useEffect(() => {
    if (isGenerating) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeChat?.messages?.length, isGenerating]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 100);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // No chat selected
  if (!activeChat) {
    return (
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            gap: '2rem',
          }}
        >
          {/* Welcome */}
          <div style={{ textAlign: 'center', maxWidth: '480px' }}>
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 'var(--radius-xl)',
                background: 'linear-gradient(135deg, #7C9CFF 0%, #A78BFA 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem',
                boxShadow: '0 0 24px rgba(124, 156, 255, 0.3)',
              }}
            >
              <Sparkles size={22} color="#0B0B0C" />
            </div>
            <h2
              style={{
                fontSize: '22px',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                marginBottom: '8px',
              }}
            >
              What can I help you with?
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--color-text-muted)', lineHeight: 1.7 }}>
              Start a new conversation or pick up where you left off.
              Kayo is your intelligent workspace for ideas, code, and analysis.
            </p>
          </div>

          {/* Suggestion cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '10px',
              width: '100%',
              maxWidth: '560px',
            }}
          >
            {SUGGESTION_CARDS.map((card) => (
              <button
                key={card.label}
                onClick={() => {
                  createNewChat();
                }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  padding: '14px',
                  background: 'var(--color-elevated)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all var(--transition-base)',
                  fontFamily: 'inherit',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border-hover)';
                  e.currentTarget.style.background = 'var(--color-surface-active)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.background = 'var(--color-elevated)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <span style={{ color: card.color }}>{card.icon}</span>
                <span
                  style={{
                    fontSize: '12.5px',
                    color: 'var(--color-text-secondary)',
                    lineHeight: 1.4,
                    fontWeight: 500,
                  }}
                >
                  {card.label}
                </span>
              </button>
            ))}
          </div>

          <button
            onClick={createNewChat}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              background: 'var(--color-accent)',
              border: 'none',
              borderRadius: 'var(--radius-lg)',
              cursor: 'pointer',
              color: '#0B0B0C',
              fontSize: '13.5px',
              fontWeight: 600,
              fontFamily: 'inherit',
              transition: 'all var(--transition-fast)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.9';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <Plus size={15} />
            New Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
      {/* Main chat area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
        {/* Messages */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem 1.5rem 0',
          }}
        >
          {activeChat.messages.length === 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                minHeight: '200px',
                gap: '0.5rem',
              }}
            >
              <p style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>
                Start the conversation...
              </p>
            </div>
          ) : (
            <>
              {activeChat.messages.map((message, idx) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  onRegenerate={
                    message.role === 'assistant'
                      ? () => {
                          const userMsg = activeChat.messages[idx - 1];
                          if (userMsg) sendMessage(activeChat.id, userMsg.content);
                        }
                      : undefined
                  }
                />
              ))}
              <div style={{ height: '1rem' }} />
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Scroll to bottom */}
        {showScrollBtn && (
          <button
            onClick={scrollToBottom}
            style={{
              position: 'absolute',
              bottom: '100px',
              right: '1.5rem',
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--color-elevated)',
              border: '1px solid var(--color-border)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-text-muted)',
              boxShadow: 'var(--shadow-md)',
              animation: 'fadeIn 200ms both',
            }}
          >
            <ArrowDown size={14} />
          </button>
        )}

        {/* Composer */}
        <ChatComposer
          chatId={activeChat.id}
          onSend={(content) => sendMessage(activeChat.id, content)}
          modelId={activeChat.modelId}
          onModelChange={(modelId) => updateChat(activeChat.id, { modelId })}
          isGenerating={isGenerating}
          onStop={stopGeneration}
        />
      </div>

      {/* Right panel */}
      {isRightPanelOpen && <ChatRightPanel chat={activeChat} />}
    </div>
  );
};
