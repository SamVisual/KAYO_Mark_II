import React, { useState } from 'react';
import {
  Copy,
  Check,
  RefreshCw,
  User,
  Sparkles,
  ChevronDown,
  ChevronRight,
  Terminal,
} from 'lucide-react';
import { Message } from '../../types';

interface ChatMessageProps {
  message: Message;
  onRegenerate?: () => void;
}

const parseContent = (content: string) => {
  const parts: { type: 'text' | 'code'; content: string; language?: string; filename?: string }[] = [];
  const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: content.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'code', language: match[1] || 'text', content: match[2].trim() });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: 'text', content: content.slice(lastIndex) });
  }

  return parts.length > 0 ? parts : [{ type: 'text' as const, content }];
};

const renderText = (text: string, isStreaming: boolean) => {
  const lines = text.split('\n');
  let inTable = false;
  const tableRows: string[][] = [];

  const flushTable = (key: string) => {
    if (tableRows.length < 2) {
      inTable = false;
      tableRows.length = 0;
      return null;
    }
    const headers = tableRows[0];
    const body = tableRows.slice(2);
    const result = (
      <table key={key} className="prose-table" style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '0.875rem', fontSize: '0.875rem' }}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} style={{ padding: '0.5rem 0.75rem', textAlign: 'left', fontWeight: 600, color: 'var(--color-text-secondary)', borderBottom: '1px solid var(--color-border)' }}>
                {h.trim()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci} style={{ padding: '0.5rem 0.75rem', color: 'var(--color-text-primary)', borderBottom: '1px solid var(--color-border)' }}>
                  {cell.trim()}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
    inTable = false;
    tableRows.length = 0;
    return result;
  };

  const elements: React.ReactNode[] = [];
  let textBuffer: string[] = [];
  let listBuffer: string[] = [];
  let isOrderedList = false;

  const flushText = () => {
    if (textBuffer.length > 0) {
      const txt = textBuffer.join('\n');
      elements.push(
        <p key={`text-${elements.length}`} style={{ marginBottom: '0.875rem', lineHeight: 1.75, color: 'var(--color-text-primary)' }}>
          {renderInline(txt, isStreaming && textBuffer === lines.slice(-textBuffer.length))}
        </p>
      );
      textBuffer = [];
    }
  };

  const flushList = () => {
    if (listBuffer.length > 0) {
      const Tag = isOrderedList ? 'ol' : 'ul';
      elements.push(
        <Tag key={`list-${elements.length}`} style={{ paddingLeft: '1.5rem', marginBottom: '0.875rem' }}>
          {listBuffer.map((item, i) => (
            <li key={i} style={{ marginBottom: '0.2rem', lineHeight: 1.6, color: 'var(--color-text-primary)' }}>
              {renderInline(item, false)}
            </li>
          ))}
        </Tag>
      );
      listBuffer = [];
    }
  };

  lines.forEach((line, idx) => {
    const isLast = idx === lines.length - 1;

    if (line.startsWith('|') && line.includes('|')) {
      flushText(); flushList();
      const cells = line.split('|').filter((_, i, a) => i > 0 && i < a.length - 1);
      if (cells.every((c) => /^[-:\s]+$/.test(c))) return;
      tableRows.push(cells);
      inTable = true;
      if (isLast || !lines[idx + 1]?.startsWith('|')) {
        const t = flushTable(`table-${elements.length}`);
        if (t) elements.push(t);
      }
      return;
    }

    if (inTable) {
      const t = flushTable(`table-${elements.length}`);
      if (t) elements.push(t);
    }

    if (line.startsWith('# ')) {
      flushText(); flushList();
      elements.push(<h2 key={`h1-${idx}`} style={{ fontSize: '18px', fontWeight: 700, marginBottom: '0.5rem', marginTop: idx > 0 ? '1.25rem' : 0 }}>{renderInline(line.slice(2), false)}</h2>);
    } else if (line.startsWith('## ')) {
      flushText(); flushList();
      elements.push(<h3 key={`h2-${idx}`} style={{ fontSize: '15px', fontWeight: 600, marginBottom: '0.4rem', marginTop: idx > 0 ? '1rem' : 0 }}>{renderInline(line.slice(3), false)}</h3>);
    } else if (line.startsWith('### ')) {
      flushText(); flushList();
      elements.push(<h4 key={`h3-${idx}`} style={{ fontSize: '13.5px', fontWeight: 600, marginBottom: '0.3rem', marginTop: idx > 0 ? '0.75rem' : 0, color: 'var(--color-text-secondary)' }}>{renderInline(line.slice(4), false)}</h4>);
    } else if (line.startsWith('---')) {
      flushText(); flushList();
      elements.push(<hr key={`hr-${idx}`} style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '1rem 0' }} />);
    } else if (/^[-*]\s/.test(line)) {
      flushText();
      if (isOrderedList) flushList();
      isOrderedList = false;
      listBuffer.push(line.slice(2));
    } else if (/^\d+\.\s/.test(line)) {
      flushText();
      if (!isOrderedList) flushList();
      isOrderedList = true;
      listBuffer.push(line.replace(/^\d+\.\s/, ''));
    } else if (line === '') {
      flushText(); flushList();
    } else {
      if (listBuffer.length > 0) flushList();
      textBuffer.push(line);
      if (isLast) flushText();
    }
  });

  flushText();
  flushList();

  return elements;
};

const renderInline = (text: string, addCursor: boolean) => {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code key={i} style={{ background: 'var(--color-elevated)', padding: '0.15em 0.4em', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', color: 'var(--color-accent)', fontSize: '0.85em' }}>
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return <em key={i}>{part.slice(1, -1)}</em>;
        }
        return <span key={i}>{part}</span>;
      })}
      {addCursor && <span className="cursor-blink" />}
    </>
  );
};

const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        background: '#0D0F12',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '1rem',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          borderBottom: collapsed ? 'none' : '1px solid var(--color-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Terminal size={12} color="var(--color-text-muted)" />
          <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 500 }}>
            {language}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            onClick={() => setCollapsed((v) => !v)}
            style={{
              padding: '3px 6px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-text-muted)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontFamily: 'inherit',
            }}
          >
            {collapsed ? <ChevronRight size={11} /> : <ChevronDown size={11} />}
          </button>
          <button
            onClick={handleCopy}
            style={{
              padding: '3px 7px',
              background: copied ? 'rgba(16,185,129,0.12)' : 'var(--color-elevated)',
              border: `1px solid ${copied ? 'rgba(16,185,129,0.2)' : 'var(--color-border)'}`,
              borderRadius: 'var(--radius-sm)',
              cursor: 'pointer',
              color: copied ? 'var(--color-success)' : 'var(--color-text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontFamily: 'inherit',
              transition: 'all var(--transition-fast)',
            }}
          >
            {copied ? <Check size={11} /> : <Copy size={11} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      {!collapsed && (
        <pre style={{ padding: '12px 16px', overflowX: 'auto', margin: 0 }}>
          <code style={{ color: '#E2E8F0', fontSize: '13px', lineHeight: 1.7, fontFamily: "'JetBrains Mono', 'Fira Code', 'SF Mono', Consolas, monospace" }}>
            {code}
          </code>
        </pre>
      )}
    </div>
  );
};

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onRegenerate }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  const isStreaming = message.status === 'streaming';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const parts = isUser ? [] : parseContent(message.content);

  return (
    <div
      className="animate-fade-in"
      style={{
        display: 'flex',
        gap: '12px',
        padding: '16px 0',
        alignItems: 'flex-start',
      }}
    >
      {/* Avatar */}
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: isUser ? 'var(--radius-md)' : '50%',
          background: isUser
            ? 'var(--color-elevated)'
            : 'linear-gradient(135deg, #7C9CFF 0%, #A78BFA 100%)',
          border: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '2px',
        }}
      >
        {isUser ? (
          <User size={13} color="var(--color-text-muted)" />
        ) : (
          <Sparkles size={13} color="#0B0B0C" />
        )}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: '12.5px',
            fontWeight: 600,
            color: 'var(--color-text-secondary)',
            marginBottom: '6px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {isUser ? 'You' : 'Kayo'}
          {message.tokens && (
            <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 400 }}>
              {message.tokens} tokens
            </span>
          )}
          {isStreaming && (
            <span style={{ fontSize: '11px', color: 'var(--color-accent)', fontWeight: 400 }}>
              Generating...
            </span>
          )}
        </div>

        {/* Thinking state */}
        {message.isThinking && message.content === '' && (
          <div
            style={{
              display: 'flex',
              gap: '5px',
              alignItems: 'center',
              padding: '4px 0',
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: 'var(--color-accent)',
                  animation: `pulse 1.4s ease ${i * 0.2}s infinite`,
                  opacity: 0.7,
                }}
              />
            ))}
          </div>
        )}

        {/* Message content */}
        {isUser ? (
          <p
            style={{
              color: 'var(--color-text-primary)',
              fontSize: '14.5px',
              lineHeight: 1.65,
              whiteSpace: 'pre-wrap',
            }}
          >
            {message.content}
          </p>
        ) : (
          <div>
            {parts.map((part, idx) => {
              const isLastPart = idx === parts.length - 1;
              if (part.type === 'code') {
                return (
                  <CodeBlock
                    key={idx}
                    language={part.language ?? 'text'}
                    code={part.content}
                  />
                );
              }
              return (
                <div key={idx} style={{ fontSize: '14.5px' }}>
                  {renderText(
                    part.content,
                    isStreaming && isLastPart
                  )}
                </div>
              );
            })}
            {isStreaming && message.content === '' && null}
          </div>
        )}

        {/* Message actions */}
        {!isStreaming && !message.isThinking && message.content && (
          <div
            style={{
              display: 'flex',
              gap: '4px',
              marginTop: '8px',
              opacity: 0,
              transition: 'opacity var(--transition-fast)',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}
          >
            <button
              onClick={handleCopy}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '3px 7px',
                background: copied ? 'rgba(16,185,129,0.1)' : 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                cursor: 'pointer',
                color: copied ? 'var(--color-success)' : 'var(--color-text-muted)',
                fontSize: '11px',
                fontFamily: 'inherit',
                transition: 'all var(--transition-fast)',
              }}
            >
              {copied ? <Check size={11} /> : <Copy size={11} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            {!isUser && onRegenerate && (
              <button
                onClick={onRegenerate}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '3px 7px',
                  background: 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  color: 'var(--color-text-muted)',
                  fontSize: '11px',
                  fontFamily: 'inherit',
                  transition: 'all var(--transition-fast)',
                }}
              >
                <RefreshCw size={11} />
                Regenerate
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
