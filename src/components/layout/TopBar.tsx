import React from 'react';
import {
  PanelRight,
  Command,
  Search,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';

const TAB_LABELS: Record<string, string> = {
  chat: 'Chat',
  agents: 'Agents',
  history: 'Chat History',
  vibecode: 'Vibe Code',
  memory: 'Memory',
  files: 'Files',
  prompts: 'Prompt Presets',
  settings: 'Settings',
};

export const TopBar: React.FC = () => {
  const {
    activeTab,
    chats,
    activeChatId,
    isRightPanelOpen,
    toggleRightPanel,
    setCommandPaletteOpen,
  } = useAppStore();

  const activeChat = chats.find((c) => c.id === activeChatId);
  const title =
    activeTab === 'chat' && activeChat
      ? activeChat.title
      : TAB_LABELS[activeTab] ?? activeTab;

  return (
    <header
      style={{
        height: '48px',
        display: 'flex',
        alignItems: 'center',
        padding: '0 1rem',
        borderBottom: '1px solid var(--color-border)',
        gap: '12px',
        flexShrink: 0,
        background: 'var(--color-panel)',
      }}
    >
      <h1
        style={{
          fontSize: '14px',
          fontWeight: 600,
          color: 'var(--color-text-primary)',
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          letterSpacing: '-0.01em',
        }}
      >
        {title}
      </h1>

      {/* Search / Command Palette */}
      <button
        onClick={() => setCommandPaletteOpen(true)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '5px 10px',
          background: 'var(--color-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          cursor: 'pointer',
          color: 'var(--color-text-muted)',
          fontSize: '12px',
          fontFamily: 'inherit',
          transition: 'all var(--transition-fast)',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-border-hover)';
          e.currentTarget.style.color = 'var(--color-text-secondary)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.color = 'var(--color-text-muted)';
        }}
      >
        <Search size={12} />
        Search...
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '2px',
            fontSize: '11px',
            padding: '1px 4px',
            background: 'var(--color-bg)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
            marginLeft: '8px',
          }}
        >
          <Command size={9} />K
        </span>
      </button>

      {/* Right Panel Toggle */}
      <button
        onClick={toggleRightPanel}
        title={isRightPanelOpen ? 'Close panel' : 'Open panel'}
        style={{
          padding: '6px',
          background: isRightPanelOpen ? 'var(--color-surface-active)' : 'transparent',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          cursor: 'pointer',
          color: isRightPanelOpen ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
          display: 'flex',
          alignItems: 'center',
          transition: 'all var(--transition-fast)',
        }}
        onMouseEnter={(e) => {
          if (!isRightPanelOpen) {
            e.currentTarget.style.background = 'var(--color-surface-hover)';
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isRightPanelOpen) {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--color-text-muted)';
          }
        }}
      >
        <PanelRight size={15} />
      </button>
    </header>
  );
};
