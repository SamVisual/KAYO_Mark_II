import React, { useState } from 'react';
import {
  FileText,
  Image,
  FileCode,
  Database,
  File,
  Search,
  Upload,
  Trash2,
  ExternalLink,
  Tag,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { FileEntry } from '../../types';
import { Badge } from '../shared/Badge';
import { EmptyState } from '../shared/EmptyState';
import { formatDistanceToNow } from 'date-fns';

const FILE_ICONS: Record<string, React.ReactNode> = {
  document: <FileText size={18} />,
  image: <Image size={18} />,
  code: <FileCode size={18} />,
  data: <Database size={18} />,
  other: <File size={18} />,
};

const FILE_COLORS: Record<string, string> = {
  document: '#7C9CFF',
  image: '#10B981',
  code: '#F59E0B',
  data: '#8B5CF6',
  other: '#6B7280',
};

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

export const FilesTab: React.FC = () => {
  const { files, deleteFile } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [view, setView] = useState<'grid' | 'list'>('list');

  const filtered = files.filter((f) => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesType = filterType === 'all' || f.type === filterType;
    return matchesSearch && matchesType;
  });

  const totalSize = filtered.reduce((sum, f) => sum + f.size, 0);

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
        <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
          <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search files..."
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

        <div style={{ display: 'flex', gap: '4px' }}>
          {['all', 'document', 'image', 'code', 'data', 'other'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              style={{
                padding: '5px 10px',
                background: filterType === type ? 'var(--color-surface-active)' : 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                color: filterType === type ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                fontSize: '12px',
                fontFamily: 'inherit',
                fontWeight: filterType === type ? 500 : 400,
                textTransform: 'capitalize',
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap',
              }}
            >
              {type}
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
          {filtered.length} files · {formatBytes(totalSize)}
        </span>

        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '7px 14px',
            background: 'var(--color-accent-dim)',
            border: '1px solid rgba(124,156,255,0.2)',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            color: 'var(--color-accent)',
            fontSize: '13px',
            fontWeight: 500,
            fontFamily: 'inherit',
          }}
        >
          <Upload size={13} />
          Upload
        </button>
      </div>

      {/* File list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.5rem' }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileText size={22} />}
            title="No files found"
            description="Upload files to attach them to conversations and give AI full context."
            action={
              <button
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
                <Upload size={13} />
                Upload File
              </button>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {/* Header */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '32px 1fr 100px 120px 100px 80px',
                gap: '12px',
                padding: '4px 10px',
                fontSize: '11px',
                fontWeight: 600,
                color: 'var(--color-text-muted)',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              <div />
              <div>Name</div>
              <div>Type</div>
              <div>Size</div>
              <div>Uploaded</div>
              <div />
            </div>

            {filtered.map((file) => (
              <div
                key={file.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '32px 1fr 100px 120px 100px 80px',
                  gap: '12px',
                  padding: '10px',
                  background: 'var(--color-elevated)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-lg)',
                  alignItems: 'center',
                  transition: 'all var(--transition-fast)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--color-border-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--radius-md)',
                    background: `${FILE_COLORS[file.type]}18`,
                    border: `1px solid ${FILE_COLORS[file.type]}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: FILE_COLORS[file.type],
                  }}
                >
                  {FILE_ICONS[file.type]}
                </div>

                <div style={{ minWidth: 0 }}>
                  <div className="truncate" style={{ fontSize: '13.5px', fontWeight: 500, color: 'var(--color-text-primary)' }}>
                    {file.name}
                  </div>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                    {file.tags.map((tag) => (
                      <Badge key={tag} variant="muted" size="sm">{tag}</Badge>
                    ))}
                    {file.linkedChatIds && file.linkedChatIds.length > 0 && (
                      <Badge variant="accent" size="sm">{file.linkedChatIds.length} chat{file.linkedChatIds.length !== 1 ? 's' : ''}</Badge>
                    )}
                  </div>
                </div>

                <div>
                  <Badge variant="muted">{file.type}</Badge>
                </div>

                <div style={{ fontSize: '12.5px', color: 'var(--color-text-secondary)' }}>
                  {formatBytes(file.size)}
                </div>

                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  {formatDistanceToNow(new Date(file.uploadedAt), { addSuffix: true })}
                </div>

                <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                  <button
                    style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}
                    title="Open"
                  >
                    <ExternalLink size={13} />
                  </button>
                  <button
                    onClick={() => deleteFile(file.id)}
                    style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-error)', display: 'flex', opacity: 0.7 }}
                    title="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
