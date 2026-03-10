import React, { useState } from 'react';
import {
  Search,
  MessageSquare,
  Star,
  Pin,
  Trash2,
  Edit3,
  Archive,
  ChevronDown,
  Filter,
  Clock,
  Bot,
  Cpu,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { Chat } from '../../types';
import { MODELS } from '../../data/mockData';
import { Badge } from '../shared/Badge';
import { EmptyState } from '../shared/EmptyState';
import { formatDistanceToNow, isToday, isYesterday, isThisWeek } from 'date-fns';

const groupChats = (chats: Chat[]) => {
  const groups: Record<string, Chat[]> = {
    Today: [],
    Yesterday: [],
    'This Week': [],
    Earlier: [],
  };

  chats.forEach((chat) => {
    const date = new Date(chat.updatedAt);
    if (isToday(date)) groups['Today'].push(chat);
    else if (isYesterday(date)) groups['Yesterday'].push(chat);
    else if (isThisWeek(date)) groups['This Week'].push(chat);
    else groups['Earlier'].push(chat);
  });

  return Object.entries(groups).filter(([, chats]) => chats.length > 0);
};

interface ChatRowProps {
  chat: Chat;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onRename: () => void;
  onToggleFavorite: () => void;
  onTogglePin: () => void;
  onArchive: () => void;
}

const ChatRow: React.FC<ChatRowProps> = ({
  chat,
  isSelected,
  onSelect,
  onDelete,
  onRename,
  onToggleFavorite,
  onTogglePin,
  onArchive,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const model = MODELS.find((m) => m.id === chat.modelId);
  const { agents } = useAppStore();
  const agent = agents.find((a) => a.id === chat.agentId);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setMenuOpen(false); }}
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '10px 16px',
        background: isSelected ? 'var(--color-surface-active)' : isHovered ? 'var(--color-surface-hover)' : 'transparent',
        borderRadius: 'var(--radius-md)',
        cursor: 'pointer',
        transition: 'background var(--transition-fast)',
        position: 'relative',
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-elevated)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: isSelected ? 'var(--color-accent)' : 'var(--color-text-muted)',
          flexShrink: 0,
        }}
      >
        <MessageSquare size={14} />
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '3px',
          }}
        >
          {chat.isPinned && <Pin size={10} color="var(--color-text-muted)" />}
          {chat.isFavorite && <Star size={10} fill="var(--color-warning)" color="var(--color-warning)" />}
          <span
            className="truncate"
            style={{
              fontSize: '13.5px',
              fontWeight: isSelected ? 600 : 500,
              color: 'var(--color-text-primary)',
            }}
          >
            {chat.title}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span
            style={{
              fontSize: '11.5px',
              color: 'var(--color-text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
            }}
          >
            <Cpu size={10} />
            {model?.name ?? chat.modelId}
          </span>
          {agent && (
            <span
              style={{
                fontSize: '11.5px',
                color: 'var(--color-text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '3px',
              }}
            >
              <Bot size={10} />
              {agent.name}
            </span>
          )}
          <span
            style={{
              fontSize: '11.5px',
              color: 'var(--color-text-muted)',
            }}
          >
            {chat.messages.length} messages
          </span>
          {chat.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="muted" size="sm">{tag}</Badge>
          ))}
        </div>
      </div>

      {/* Time */}
      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>
        {formatDistanceToNow(new Date(chat.updatedAt), { addSuffix: true })}
      </span>

      {/* Actions */}
      {(isHovered || menuOpen) && (
        <div
          style={{ display: 'flex', gap: '4px', flexShrink: 0 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onToggleFavorite}
            title={chat.isFavorite ? 'Unfavorite' : 'Favorite'}
            style={{
              padding: '4px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: chat.isFavorite ? 'var(--color-warning)' : 'var(--color-text-muted)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
            }}
          >
            <Star size={13} fill={chat.isFavorite ? 'var(--color-warning)' : 'none'} />
          </button>
          <button
            onClick={onRename}
            title="Rename"
            style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', borderRadius: 'var(--radius-sm)', display: 'flex' }}
          >
            <Edit3 size={13} />
          </button>
          <button
            onClick={onDelete}
            title="Delete"
            style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-error)', borderRadius: 'var(--radius-sm)', display: 'flex', opacity: 0.7 }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}
    </div>
  );
};

export const HistoryTab: React.FC = () => {
  const { chats, setActiveChat, activeChatId, deleteChat, updateChat, setActiveTab } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const filtered = chats.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesArchive = showArchived ? c.isArchived : !c.isArchived;
    return matchesSearch && matchesArchive;
  });

  const pinnedChats = filtered.filter((c) => c.isPinned);
  const unpinnedChats = filtered.filter((c) => !c.isPinned);
  const groups = groupChats(unpinnedChats);

  const handleSelectChat = (chatId: string) => {
    setActiveChat(chatId);
    setActiveTab('chat');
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
        <div style={{ position: 'relative', flex: 1, maxWidth: '360px' }}>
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
            placeholder="Search conversations..."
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
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
          />
        </div>

        <button
          onClick={() => setShowArchived((v) => !v)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            background: showArchived ? 'var(--color-surface-active)' : 'transparent',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: showArchived ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
            fontSize: '12.5px',
            fontFamily: 'inherit',
            transition: 'all var(--transition-fast)',
          }}
        >
          <Archive size={13} />
          {showArchived ? 'Hide Archived' : 'Show Archived'}
        </button>

        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginLeft: 'auto' }}>
          {filtered.length} conversation{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 1.25rem' }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<MessageSquare size={22} />}
            title={searchQuery ? 'No results' : 'No conversations yet'}
            description={
              searchQuery
                ? `No chats matching "${searchQuery}"`
                : 'Your conversation history will appear here.'
            }
          />
        ) : (
          <>
            {/* Pinned */}
            {pinnedChats.length > 0 && (
              <div style={{ marginBottom: '1.5rem' }}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    padding: '4px 8px',
                    marginBottom: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <Pin size={10} />
                  Pinned
                </div>
                {pinnedChats.map((chat) => (
                  <ChatRow
                    key={chat.id}
                    chat={chat}
                    isSelected={chat.id === activeChatId}
                    onSelect={() => handleSelectChat(chat.id)}
                    onDelete={() => deleteChat(chat.id)}
                    onRename={() => {
                      const newTitle = prompt('Rename:', chat.title);
                      if (newTitle) updateChat(chat.id, { title: newTitle });
                    }}
                    onToggleFavorite={() => updateChat(chat.id, { isFavorite: !chat.isFavorite })}
                    onTogglePin={() => updateChat(chat.id, { isPinned: !chat.isPinned })}
                    onArchive={() => updateChat(chat.id, { isArchived: !chat.isArchived })}
                  />
                ))}
              </div>
            )}

            {/* Grouped */}
            {groups.map(([groupLabel, groupChats]) => (
              <div key={groupLabel} style={{ marginBottom: '1.5rem' }}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'var(--color-text-muted)',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    padding: '4px 8px',
                    marginBottom: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  <Clock size={10} />
                  {groupLabel}
                </div>
                {groupChats.map((chat) => (
                  <ChatRow
                    key={chat.id}
                    chat={chat}
                    isSelected={chat.id === activeChatId}
                    onSelect={() => handleSelectChat(chat.id)}
                    onDelete={() => deleteChat(chat.id)}
                    onRename={() => {
                      const newTitle = prompt('Rename:', chat.title);
                      if (newTitle) updateChat(chat.id, { title: newTitle });
                    }}
                    onToggleFavorite={() => updateChat(chat.id, { isFavorite: !chat.isFavorite })}
                    onTogglePin={() => updateChat(chat.id, { isPinned: !chat.isPinned })}
                    onArchive={() => updateChat(chat.id, { isArchived: !chat.isArchived })}
                  />
                ))}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
};
