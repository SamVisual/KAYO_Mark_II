import React, { useRef, useEffect, useState } from 'react';
import {
  Plus,
  Code2,
  FileCode,
  FolderOpen,
  GitBranch,
  Play,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Send,
  Square,
  Cpu,
  Layers,
  Terminal,
  Sparkles,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { ChatMessage } from '../chat/ChatMessage';
import { ModelPicker } from '../shared/ModelPicker';
import { EmptyState } from '../shared/EmptyState';
import { Badge } from '../shared/Badge';
import { VibeCodeFile } from '../../types';

const VIBE_QUICK_ACTIONS = [
  { icon: <Sparkles size={12} />, label: 'Generate component' },
  { icon: <RefreshCw size={12} />, label: 'Refactor' },
  { icon: <Terminal size={12} />, label: 'Debug' },
  { icon: <FileCode size={12} />, label: 'Explain code' },
  { icon: <Layers size={12} />, label: 'Optimize' },
];

const CODING_PRESETS = [
  'Review this code for bugs and improvements:',
  'Write unit tests for this function:',
  'Refactor this to be more readable:',
  'Explain what this code does:',
  'Optimize this for performance:',
  'Debug this error:',
];

export const VibeCodeTab: React.FC = () => {
  const {
    vibeSessions,
    vibeProjects,
    activeVibeSessionId,
    setActiveVibeSession,
    createVibeSession,
    sendVibeMessage,
    isGenerating,
    stopGeneration,
    isRightPanelOpen,
  } = useAppStore();

  const [input, setInput] = useState('');
  const [showPresets, setShowPresets] = useState(false);
  const [selectedModel, setSelectedModel] = useState<'claude-opus-4-6' | 'claude-sonnet-4-6'>('claude-opus-4-6');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeSession = vibeSessions.find((s) => s.id === activeVibeSessionId);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.messages?.length]);

  const handleSend = () => {
    if (!input.trim() || isGenerating) return;
    if (!activeVibeSessionId) {
      createVibeSession();
      setTimeout(() => {
        const state = useAppStore.getState();
        if (state.activeVibeSessionId) {
          sendVibeMessage(state.activeVibeSessionId, input.trim());
        }
      }, 50);
    } else {
      sendVibeMessage(activeVibeSessionId, input.trim());
    }
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  const groupedSessions = {
    projects: vibeProjects,
    sessions: vibeSessions,
  };

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
      {/* Left: Sessions sidebar */}
      <aside
        style={{
          width: sidebarCollapsed ? '40px' : '200px',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
          background: 'var(--color-panel)',
          transition: 'width var(--transition-slow)',
          overflow: 'hidden',
        }}
      >
        {!sidebarCollapsed && (
          <>
            {/* New session button */}
            <div style={{ padding: '10px 8px', flexShrink: 0 }}>
              <button
                onClick={() => createVibeSession()}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 9px',
                  background: 'var(--color-accent-dim)',
                  border: '1px solid rgba(124,156,255,0.2)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  color: 'var(--color-accent)',
                  fontSize: '12px',
                  fontWeight: 500,
                  fontFamily: 'inherit',
                  transition: 'background var(--transition-fast)',
                }}
              >
                <Plus size={12} />
                New Session
              </button>
            </div>

            {/* Projects */}
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                padding: '6px 12px 4px',
                flexShrink: 0,
              }}
            >
              Projects
            </div>
            <div style={{ padding: '0 8px', flexShrink: 0 }}>
              {vibeProjects.map((project) => (
                <div
                  key={project.id}
                  style={{
                    padding: '5px 8px',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    transition: 'background var(--transition-fast)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <FolderOpen size={12} color="var(--color-warning)" />
                    <span className="truncate" style={{ fontSize: '12px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                      {project.name}
                    </span>
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--color-text-muted)', paddingLeft: '18px', marginTop: '1px' }}>
                    {project.files.length} files
                  </div>
                </div>
              ))}
            </div>

            {/* Sessions */}
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                padding: '10px 12px 4px',
                flexShrink: 0,
              }}
            >
              Sessions
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 8px 8px' }}>
              {vibeSessions.map((session) => (
                <button
                  key={session.id}
                  onClick={() => setActiveVibeSession(session.id)}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    display: 'block',
                    padding: '6px 8px',
                    borderRadius: 'var(--radius-sm)',
                    background:
                      activeVibeSessionId === session.id
                        ? 'var(--color-surface-active)'
                        : 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'background var(--transition-fast)',
                    marginBottom: '1px',
                  }}
                  onMouseEnter={(e) => {
                    if (activeVibeSessionId !== session.id)
                      e.currentTarget.style.background = 'var(--color-surface-hover)';
                  }}
                  onMouseLeave={(e) => {
                    if (activeVibeSessionId !== session.id)
                      e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div className="truncate" style={{ fontSize: '12px', color: activeVibeSessionId === session.id ? 'var(--color-text-primary)' : 'var(--color-text-secondary)', fontWeight: activeVibeSessionId === session.id ? 500 : 400 }}>
                    {session.title}
                  </div>
                  {session.projectName && (
                    <div style={{ fontSize: '10.5px', color: 'var(--color-text-muted)', marginTop: '1px' }}>
                      {session.projectName}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed((v) => !v)}
          style={{
            padding: '8px',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderTop: '1px solid var(--color-border)',
            flexShrink: 0,
            transition: 'color var(--transition-fast)',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-text-secondary)')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-text-muted)')}
        >
          {sidebarCollapsed ? <ChevronRight size={13} /> : <Code2 size={13} />}
        </button>
      </aside>

      {/* Center: Chat */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {/* Header bar */}
        <div
          style={{
            padding: '0 1rem',
            height: '44px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            borderBottom: '1px solid var(--color-border)',
            flexShrink: 0,
          }}
        >
          <Code2 size={14} color="var(--color-accent)" />
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
            {activeSession ? activeSession.title : 'Vibe Code'}
          </span>
          {activeSession?.projectName && (
            <>
              <span style={{ color: 'var(--color-text-muted)', fontSize: '13px' }}>/</span>
              <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                {activeSession.projectName}
              </span>
            </>
          )}
          <div style={{ flex: 1 }} />
          {/* Quick actions */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {VIBE_QUICK_ACTIONS.map((action) => (
              <button
                key={action.label}
                title={action.label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  background: 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  color: 'var(--color-text-muted)',
                  fontSize: '11.5px',
                  fontFamily: 'inherit',
                  transition: 'all var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--color-surface-hover)';
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--color-text-muted)';
                }}
              >
                {action.icon}
                <span className="truncate" style={{ maxWidth: '70px' }}>{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem 1.25rem 0',
          }}
        >
          {!activeSession || activeSession.messages.length === 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                minHeight: '200px',
                gap: '1.5rem',
              }}
            >
              <div style={{ textAlign: 'center', maxWidth: '400px' }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 'var(--radius-xl)',
                    background: 'linear-gradient(135deg, #10B981 0%, #7C9CFF 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem',
                    boxShadow: '0 0 20px rgba(16, 185, 129, 0.25)',
                  }}
                >
                  <Code2 size={20} color="#0B0B0C" />
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '6px', letterSpacing: '-0.01em' }}>
                  Code with AI
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.65 }}>
                  A focused workspace for AI-powered coding. Generate, debug, refactor, and understand code with full project context.
                </p>
              </div>

              {/* Preset prompts */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center', maxWidth: '460px' }}>
                {CODING_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setInput(preset)}
                    style={{
                      padding: '5px 12px',
                      background: 'var(--color-elevated)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-full)',
                      cursor: 'pointer',
                      color: 'var(--color-text-secondary)',
                      fontSize: '12px',
                      fontFamily: 'inherit',
                      transition: 'all var(--transition-fast)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border-hover)';
                      e.currentTarget.style.color = 'var(--color-text-primary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                    }}
                  >
                    {preset.length > 35 ? preset.slice(0, 35) + '...' : preset}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {activeSession.messages.map((message, idx) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              <div style={{ height: '1rem' }} />
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Composer */}
        <div style={{ padding: '0 1.25rem 1.25rem', flexShrink: 0 }}>
          <div
            style={{
              background: 'var(--color-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
            }}
            onFocusCapture={(e) => (e.currentTarget.style.borderColor = 'rgba(16,185,129,0.3)')}
            onBlurCapture={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => { setInput(e.target.value); adjustHeight(); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
              }}
              placeholder="Ask about code, request generation, or paste something to review..."
              rows={1}
              style={{
                width: '100%',
                padding: '12px 14px 8px',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--color-text-primary)',
                fontSize: '14px',
                fontFamily: 'inherit',
                lineHeight: 1.6,
                resize: 'none',
                minHeight: '44px',
                maxHeight: '180px',
              }}
            />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 10px',
                borderTop: '1px solid var(--color-border)',
              }}
            >
              <ModelPicker value={selectedModel} onChange={(v) => setSelectedModel(v as 'claude-opus-4-6')} compact />

              {/* Preset picker */}
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowPresets((v) => !v)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    background: 'transparent',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    color: 'var(--color-text-muted)',
                    fontSize: '12px',
                    fontFamily: 'inherit',
                  }}
                >
                  <Layers size={11} />
                  Presets
                </button>
                {showPresets && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 'calc(100% + 6px)',
                      left: 0,
                      background: 'var(--color-panel)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-lg)',
                      boxShadow: 'var(--shadow-lg)',
                      zIndex: 50,
                      minWidth: '250px',
                      overflow: 'hidden',
                      animation: 'fadeIn 150ms both',
                    }}
                  >
                    {CODING_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        onClick={() => { setInput(preset); setShowPresets(false); }}
                        style={{
                          width: '100%',
                          padding: '8px 12px',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--color-text-secondary)',
                          fontSize: '12.5px',
                          fontFamily: 'inherit',
                          textAlign: 'left',
                          transition: 'background var(--transition-fast)',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-surface-hover)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ flex: 1 }} />

              {isGenerating ? (
                <button
                  onClick={stopGeneration}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(239,68,68,0.12)',
                    border: '1px solid rgba(239,68,68,0.2)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--color-error)',
                    flexShrink: 0,
                  }}
                >
                  <Square size={12} />
                </button>
              ) : (
                <button
                  onClick={handleSend}
                  disabled={!input.trim()}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 'var(--radius-md)',
                    background: input.trim() ? '#10B981' : 'var(--color-elevated)',
                    border: 'none',
                    cursor: input.trim() ? 'pointer' : 'not-allowed',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: input.trim() ? '#0B0B0C' : 'var(--color-text-muted)',
                    flexShrink: 0,
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <Send size={12} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Context panel */}
      {isRightPanelOpen && activeSession && (
        <aside
          style={{
            width: '200px',
            flexShrink: 0,
            borderLeft: '1px solid var(--color-border)',
            padding: '1rem',
            overflowY: 'auto',
            background: 'var(--color-panel)',
            animation: 'slideInRight 200ms both',
          }}
        >
          <div
            style={{
              fontSize: '10.5px',
              fontWeight: 600,
              color: 'var(--color-text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              marginBottom: '8px',
            }}
          >
            Context Files
          </div>
          {activeSession.contextFiles.length === 0 ? (
            <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
              No files in context. Add files to give the AI context about your project.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {activeSession.contextFiles.map((file) => (
                <div
                  key={file.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 8px',
                    background: 'var(--color-elevated)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                  }}
                >
                  <FileCode size={12} color="var(--color-accent)" />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="truncate" style={{ fontSize: '11.5px', color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                      {file.name}
                    </div>
                    <div className="truncate" style={{ fontSize: '10.5px', color: 'var(--color-text-muted)' }}>
                      {file.language}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div
            style={{
              fontSize: '10.5px',
              fontWeight: 600,
              color: 'var(--color-text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              margin: '1rem 0 8px',
            }}
          >
            Session Info
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Model</span>
              <Badge variant="muted" size="sm">{activeSession.modelId.split('-').slice(1, 3).join(' ')}</Badge>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Language</span>
              <Badge variant="accent" size="sm">{activeSession.language ?? 'any'}</Badge>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: 'var(--color-text-muted)' }}>Messages</span>
              <span style={{ color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                {activeSession.messages.length}
              </span>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};
