import React, { useState } from 'react';
import {
  MessageSquare,
  Bot,
  History,
  Code2,
  Brain,
  FileText,
  BookOpen,
  Settings,
  Plus,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  MoreHorizontal,
  Trash2,
  Edit3,
  Pin,
  Star,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { TabId } from '../../types';
import { formatDistanceToNow } from 'date-fns';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'chat', label: 'Chat', icon: <MessageSquare size={16} /> },
  { id: 'agents', label: 'Agents', icon: <Bot size={16} /> },
  { id: 'history', label: 'History', icon: <History size={16} /> },
  { id: 'vibecode', label: 'Vibe Code', icon: <Code2 size={16} /> },
  { id: 'memory', label: 'Memory', icon: <Brain size={16} /> },
  { id: 'files', label: 'Files', icon: <FileText size={16} /> },
  { id: 'prompts', label: 'Prompts', icon: <BookOpen size={16} /> },
];

export const SidebarNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    isSidebarCollapsed,
    toggleSidebar,
    chats,
    activeChatId,
    setActiveChat,
    createNewChat,
    deleteChat,
    updateChat,
  } = useAppStore();

  const [hoveredChat, setHoveredChat] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    chatId: string;
    x: number;
    y: number;
  } | null>(null);

  const recentChats = chats
    .filter((c) => !c.isArchived)
    .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
    .slice(0, 12);

  const handleChatClick = (chatId: string) => {
    setActiveChat(chatId);
    setActiveTab('chat');
  };

  const handleContextMenu = (e: React.MouseEvent, chatId: string) => {
    e.preventDefault();
    setContextMenu({ chatId, x: e.clientX, y: e.clientY });
  };

  return (
    <>
      <aside
        style={{
          width: isSidebarCollapsed ? '56px' : '240px',
          background: 'var(--color-panel)',
          borderRight: '1px solid var(--color-border)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width var(--transition-slow)',
          overflow: 'hidden',
          flexShrink: 0,
          position: 'relative',
        }}
      >
        {/* Logo */}
        <div
          style={{
            padding: '16px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            borderBottom: '1px solid var(--color-border)',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, #7C9CFF 0%, #A78BFA 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: '0 0 12px rgba(124, 156, 255, 0.3)',
            }}
          >
            <Sparkles size={14} color="#0B0B0C" />
          </div>
          {!isSidebarCollapsed && (
            <span
              style={{
                fontSize: '15px',
                fontWeight: 700,
                color: 'var(--color-text-primary)',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              Kayo
            </span>
          )}
        </div>

        {/* New Chat Button */}
        <div style={{ padding: '12px 10px 8px', flexShrink: 0 }}>
          <button
            onClick={() => {
              createNewChat();
              setActiveTab('chat');
            }}
            title="New Chat"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: isSidebarCollapsed ? '8px' : '8px 10px',
              justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
              background: 'var(--color-accent-dim)',
              border: '1px solid rgba(124,156,255,0.2)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              color: 'var(--color-accent)',
              fontSize: '13px',
              fontWeight: 500,
              fontFamily: 'inherit',
              transition: 'all var(--transition-fast)',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--color-accent-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--color-accent-dim)';
            }}
          >
            <Plus size={14} />
            {!isSidebarCollapsed && 'New Chat'}
          </button>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '4px 10px', flexShrink: 0 }}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              title={item.label}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: isSidebarCollapsed ? '8px' : '7px 10px',
                justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                background:
                  activeTab === item.id
                    ? 'var(--color-surface-active)'
                    : 'transparent',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                color:
                  activeTab === item.id
                    ? 'var(--color-text-primary)'
                    : 'var(--color-text-muted)',
                fontSize: '13px',
                fontWeight: activeTab === item.id ? 500 : 400,
                fontFamily: 'inherit',
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap',
                marginBottom: '1px',
              }}
              onMouseEnter={(e) => {
                if (activeTab !== item.id) {
                  e.currentTarget.style.background = 'var(--color-surface-hover)';
                  e.currentTarget.style.color = 'var(--color-text-secondary)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== item.id) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--color-text-muted)';
                }
              }}
            >
              <span
                style={{
                  color:
                    activeTab === item.id
                      ? 'var(--color-accent)'
                      : 'inherit',
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </span>
              {!isSidebarCollapsed && item.label}
            </button>
          ))}
        </nav>

        {/* Recent Chats */}
        {!isSidebarCollapsed && (
          <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                padding: '12px 14px 6px',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                flexShrink: 0,
              }}
            >
              Recent
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '0 10px' }}>
              {recentChats.map((chat) => (
                <div
                  key={chat.id}
                  onContextMenu={(e) => handleContextMenu(e, chat.id)}
                  onMouseEnter={() => setHoveredChat(chat.id)}
                  onMouseLeave={() => setHoveredChat(null)}
                  style={{ position: 'relative' }}
                >
                  <button
                    onClick={() => handleChatClick(chat.id)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 8px',
                      background:
                        activeChatId === chat.id
                          ? 'var(--color-surface-active)'
                          : 'transparent',
                      border: 'none',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'background var(--transition-fast)',
                      fontFamily: 'inherit',
                    }}
                    onMouseEnter={(e) => {
                      if (activeChatId !== chat.id)
                        e.currentTarget.style.background = 'var(--color-surface-hover)';
                    }}
                    onMouseLeave={(e) => {
                      if (activeChatId !== chat.id)
                        e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    {chat.isPinned && (
                      <Pin size={9} color="var(--color-text-muted)" style={{ flexShrink: 0 }} />
                    )}
                    {chat.isFavorite && (
                      <Star size={9} color="var(--color-warning)" style={{ flexShrink: 0 }} />
                    )}
                    <span
                      className="truncate"
                      style={{
                        fontSize: '12.5px',
                        color:
                          activeChatId === chat.id
                            ? 'var(--color-text-primary)'
                            : 'var(--color-text-secondary)',
                        flex: 1,
                        fontWeight: activeChatId === chat.id ? 500 : 400,
                      }}
                    >
                      {chat.title}
                    </span>
                  </button>

                  {hoveredChat === chat.id && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleContextMenu(e as unknown as React.MouseEvent, chat.id);
                      }}
                      style={{
                        position: 'absolute',
                        right: '6px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'var(--color-elevated)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '2px 4px',
                        cursor: 'pointer',
                        color: 'var(--color-text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <MoreHorizontal size={11} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings */}
        <div
          style={{
            padding: '8px 10px 12px',
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0,
          }}
        >
          <button
            onClick={() => setActiveTab('settings')}
            title="Settings"
            style={{
              flex: isSidebarCollapsed ? undefined : 1,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: isSidebarCollapsed ? '8px' : '7px 10px',
              justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
              background:
                activeTab === 'settings' ? 'var(--color-surface-active)' : 'transparent',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              color:
                activeTab === 'settings'
                  ? 'var(--color-text-primary)'
                  : 'var(--color-text-muted)',
              fontSize: '13px',
              fontFamily: 'inherit',
              transition: 'all var(--transition-fast)',
              whiteSpace: 'nowrap',
              width: isSidebarCollapsed ? '100%' : undefined,
            }}
          >
            <Settings size={15} />
            {!isSidebarCollapsed && 'Settings'}
          </button>

          {!isSidebarCollapsed && (
            <button
              onClick={toggleSidebar}
              title="Collapse sidebar"
              style={{
                padding: '6px',
                background: 'transparent',
                border: 'none',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                color: 'var(--color-text-muted)',
                display: 'flex',
                alignItems: 'center',
                transition: 'color var(--transition-fast)',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = 'var(--color-text-secondary)')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = 'var(--color-text-muted)')
              }
            >
              <ChevronLeft size={14} />
            </button>
          )}

          {isSidebarCollapsed && (
            <button
              onClick={toggleSidebar}
              title="Expand sidebar"
              style={{
                position: 'absolute',
                bottom: '50%',
                right: '-12px',
                transform: 'translateY(50%)',
                width: 24,
                height: 24,
                borderRadius: '50%',
                background: 'var(--color-elevated)',
                border: '1px solid var(--color-border)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-text-muted)',
                boxShadow: 'var(--shadow-sm)',
                zIndex: 10,
              }}
            >
              <ChevronRight size={12} />
            </button>
          )}
        </div>
      </aside>

      {/* Context Menu */}
      {contextMenu && (
        <>
          <div
            onClick={() => setContextMenu(null)}
            style={{ position: 'fixed', inset: 0, zIndex: 200 }}
          />
          <div
            style={{
              position: 'fixed',
              left: contextMenu.x,
              top: contextMenu.y,
              background: 'var(--color-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 201,
              overflow: 'hidden',
              animation: 'fadeIn 150ms both',
              minWidth: '160px',
            }}
          >
            {[
              {
                icon: <Edit3 size={13} />,
                label: 'Rename',
                action: () => {
                  const chat = chats.find((c) => c.id === contextMenu.chatId);
                  const newTitle = prompt('Rename chat:', chat?.title);
                  if (newTitle) updateChat(contextMenu.chatId, { title: newTitle });
                  setContextMenu(null);
                },
              },
              {
                icon: <Pin size={13} />,
                label: 'Pin',
                action: () => {
                  const chat = chats.find((c) => c.id === contextMenu.chatId);
                  updateChat(contextMenu.chatId, { isPinned: !chat?.isPinned });
                  setContextMenu(null);
                },
              },
              {
                icon: <Star size={13} />,
                label: 'Favorite',
                action: () => {
                  const chat = chats.find((c) => c.id === contextMenu.chatId);
                  updateChat(contextMenu.chatId, { isFavorite: !chat?.isFavorite });
                  setContextMenu(null);
                },
              },
              {
                icon: <Trash2 size={13} />,
                label: 'Delete',
                danger: true,
                action: () => {
                  deleteChat(contextMenu.chatId);
                  setContextMenu(null);
                },
              },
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
                  color: item.danger ? 'var(--color-error)' : 'var(--color-text-secondary)',
                  fontSize: '13px',
                  fontFamily: 'inherit',
                  textAlign: 'left',
                  transition: 'background var(--transition-fast)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = item.danger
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
        </>
      )}
    </>
  );
};
