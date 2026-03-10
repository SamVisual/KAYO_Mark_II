import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  MessageSquare,
  Bot,
  History,
  Code2,
  Brain,
  FileText,
  BookOpen,
  Settings,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';

const COMMANDS = [
  { id: 'new-chat', label: 'New Chat', icon: <Plus size={14} />, section: 'Actions' },
  { id: 'tab-chat', label: 'Go to Chat', icon: <MessageSquare size={14} />, section: 'Navigation' },
  { id: 'tab-agents', label: 'Go to Agents', icon: <Bot size={14} />, section: 'Navigation' },
  { id: 'tab-history', label: 'Go to History', icon: <History size={14} />, section: 'Navigation' },
  { id: 'tab-vibecode', label: 'Go to Vibe Code', icon: <Code2 size={14} />, section: 'Navigation' },
  { id: 'tab-memory', label: 'Go to Memory', icon: <Brain size={14} />, section: 'Navigation' },
  { id: 'tab-files', label: 'Go to Files', icon: <FileText size={14} />, section: 'Navigation' },
  { id: 'tab-prompts', label: 'Go to Prompts', icon: <BookOpen size={14} />, section: 'Navigation' },
  { id: 'tab-settings', label: 'Settings', icon: <Settings size={14} />, section: 'Navigation' },
];

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    setActiveTab,
    createNewChat,
    chats,
    setActiveChat,
  } = useAppStore();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  const filteredCommands = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  const filteredChats = chats
    .filter(
      (c) =>
        !c.isArchived &&
        c.title.toLowerCase().includes(query.toLowerCase())
    )
    .slice(0, 5)
    .map((c) => ({
      id: `chat-${c.id}`,
      label: c.title,
      icon: <MessageSquare size={14} />,
      section: 'Recent Chats',
      chatId: c.id,
    }));

  const allItems = [...filteredCommands, ...filteredChats];

  const handleSelect = (item: (typeof allItems)[0]) => {
    setCommandPaletteOpen(false);
    if ('chatId' in item && typeof item.chatId === 'string' && item.chatId) {
      setActiveChat(item.chatId);
      return;
    }
    switch (item.id) {
      case 'new-chat': createNewChat(); break;
      case 'tab-chat': setActiveTab('chat'); break;
      case 'tab-agents': setActiveTab('agents'); break;
      case 'tab-history': setActiveTab('history'); break;
      case 'tab-vibecode': setActiveTab('vibecode'); break;
      case 'tab-memory': setActiveTab('memory'); break;
      case 'tab-files': setActiveTab('files'); break;
      case 'tab-prompts': setActiveTab('prompts'); break;
      case 'tab-settings': setActiveTab('settings'); break;
    }
  };

  if (!isCommandPaletteOpen) return null;

  const sections = [...new Set(allItems.map((i) => i.section))];

  return (
    <div
      onClick={() => setCommandPaletteOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(4px)',
        zIndex: 1500,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '15vh',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '520px',
          maxHeight: '460px',
          background: 'var(--color-panel)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          animation: 'fadeIn 150ms both',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <Search size={16} color="var(--color-text-muted)" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIdx(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, allItems.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)); }
              if (e.key === 'Enter' && allItems[selectedIdx]) handleSelect(allItems[selectedIdx]);
              if (e.key === 'Escape') setCommandPaletteOpen(false);
            }}
            placeholder="Search or jump to..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--color-text-primary)',
              fontSize: '15px',
              fontFamily: 'inherit',
            }}
          />
          <kbd
            style={{
              fontSize: '11px',
              padding: '2px 6px',
              background: 'var(--color-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--color-text-muted)',
            }}
          >
            ESC
          </kbd>
        </div>

        <div style={{ overflowY: 'auto', flex: 1 }}>
          {allItems.length === 0 ? (
            <div
              style={{
                padding: '2rem',
                textAlign: 'center',
                color: 'var(--color-text-muted)',
                fontSize: '13px',
              }}
            >
              No results for "{query}"
            </div>
          ) : (
            sections.map((section) => {
              const sectionItems = allItems.filter((i) => i.section === section);
              return (
                <div key={section}>
                  <div
                    style={{
                      padding: '8px 16px 4px',
                      fontSize: '11px',
                      fontWeight: 600,
                      color: 'var(--color-text-muted)',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    {section}
                  </div>
                  {sectionItems.map((item) => {
                    const globalIdx = allItems.indexOf(item);
                    const isSelected = globalIdx === selectedIdx;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '9px 16px',
                          background: isSelected ? 'var(--color-surface-active)' : 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          color: 'var(--color-text-primary)',
                          fontSize: '13px',
                          fontFamily: 'inherit',
                          textAlign: 'left',
                          transition: 'background var(--transition-fast)',
                        }}
                      >
                        <span style={{ color: 'var(--color-text-muted)', flexShrink: 0 }}>
                          {item.icon}
                        </span>
                        <span style={{ flex: 1 }} className="truncate">{item.label}</span>
                        {isSelected && (
                          <ArrowRight size={13} color="var(--color-text-muted)" />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
