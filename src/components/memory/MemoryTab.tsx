import React, { useState } from 'react';
import {
  Brain,
  Plus,
  Search,
  Trash2,
  Edit3,
  ToggleLeft,
  ToggleRight,
  Tag,
  User,
  BookMarked,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { MemoryEntry } from '../../types';
import { Badge } from '../shared/Badge';
import { EmptyState } from '../shared/EmptyState';
import { formatDistanceToNow } from 'date-fns';
import { Modal } from '../shared/Modal';

const CATEGORY_META: Record<string, { label: string; icon: React.ReactNode; badge: 'accent' | 'success' | 'warning' | 'muted' }> = {
  preference: { label: 'Preference', icon: <User size={13} />, badge: 'accent' },
  fact: { label: 'Fact', icon: <BookMarked size={13} />, badge: 'success' },
  rule: { label: 'Rule', icon: <ShieldCheck size={13} />, badge: 'warning' },
  context: { label: 'Context', icon: <Lightbulb size={13} />, badge: 'muted' },
};

export const MemoryTab: React.FC = () => {
  const { memoryEntries, addMemoryEntry, updateMemoryEntry, deleteMemoryEntry } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MemoryEntry | null>(null);
  const [form, setForm] = useState({ content: '', category: 'preference', tags: '' });

  const filtered = memoryEntries.filter((m) => {
    const matchesSearch =
      m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filter === 'all' || m.category === filter || (filter === 'active' && m.isActive) || (filter === 'inactive' && !m.isActive);
    return matchesSearch && matchesFilter;
  });

  const handleSave = () => {
    if (!form.content.trim()) return;
    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingEntry) {
      updateMemoryEntry(editingEntry.id, {
        content: form.content,
        category: form.category as MemoryEntry['category'],
        tags,
      });
    } else {
      addMemoryEntry({
        content: form.content,
        category: form.category as MemoryEntry['category'],
        isActive: true,
        source: 'manual',
        tags,
      });
    }
    setIsAdding(false);
    setEditingEntry(null);
    setForm({ content: '', category: 'preference', tags: '' });
  };

  const handleEdit = (entry: MemoryEntry) => {
    setEditingEntry(entry);
    setForm({
      content: entry.content,
      category: entry.category,
      tags: entry.tags.join(', '),
    });
    setIsAdding(true);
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
        <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
          <Search size={13} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memories..."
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
          {['all', 'preference', 'fact', 'rule', 'context', 'active', 'inactive'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '5px 10px',
                background: filter === f ? 'var(--color-surface-active)' : 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                color: filter === f ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                fontSize: '12px',
                fontFamily: 'inherit',
                fontWeight: filter === f ? 500 : 400,
                textTransform: 'capitalize',
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
          {filtered.length} entries
        </span>

        <button
          onClick={() => { setIsAdding(true); setEditingEntry(null); setForm({ content: '', category: 'preference', tags: '' }); }}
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
          }}
        >
          <Plus size={13} />
          Add Memory
        </button>
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.5rem' }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Brain size={22} />}
            title="No memories found"
            description="Kayo can remember your preferences, facts, and rules. Add entries here or enable auto-memory in settings."
            action={
              <button
                onClick={() => setIsAdding(true)}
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
                Add Entry
              </button>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filtered.map((entry) => {
              const meta = CATEGORY_META[entry.category];
              return (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    padding: '12px 14px',
                    background: entry.isActive ? 'var(--color-elevated)' : 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    opacity: entry.isActive ? 1 : 0.5,
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  <span style={{ color: 'var(--color-text-muted)', marginTop: '2px', flexShrink: 0 }}>
                    {meta.icon}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13.5px', color: 'var(--color-text-primary)', lineHeight: 1.55, margin: 0, marginBottom: '6px' }}>
                      {entry.content}
                    </p>
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', alignItems: 'center' }}>
                      <Badge variant={meta.badge}>{meta.label}</Badge>
                      <Badge variant={entry.source === 'auto' ? 'muted' : 'default'} size="sm">
                        {entry.source}
                      </Badge>
                      {entry.tags.map((tag) => (
                        <Badge key={tag} variant="muted" size="sm">
                          <Tag size={9} style={{ marginRight: 2 }} />{tag}
                        </Badge>
                      ))}
                      <span style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginLeft: 'auto' }}>
                        {formatDistanceToNow(new Date(entry.updatedAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                    <button
                      onClick={() => updateMemoryEntry(entry.id, { isActive: !entry.isActive })}
                      title={entry.isActive ? 'Deactivate' : 'Activate'}
                      style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: entry.isActive ? 'var(--color-success)' : 'var(--color-text-muted)', display: 'flex' }}
                    >
                      {entry.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                    </button>
                    <button onClick={() => handleEdit(entry)} style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}>
                      <Edit3 size={13} />
                    </button>
                    <button onClick={() => deleteMemoryEntry(entry.id)} style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-error)', display: 'flex', opacity: 0.7 }}>
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isAdding}
        onClose={() => { setIsAdding(false); setEditingEntry(null); }}
        title={editingEntry ? 'Edit Memory' : 'Add Memory'}
        width={480}
        footer={
          <>
            <button
              onClick={() => { setIsAdding(false); setEditingEntry(null); }}
              style={{ padding: '7px 14px', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'var(--color-text-secondary)', fontSize: '13px', fontFamily: 'inherit' }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              style={{ padding: '7px 14px', background: 'var(--color-accent)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: '#0B0B0C', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}
            >
              {editingEntry ? 'Update' : 'Add'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Content *</label>
            <textarea
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="What should Kayo remember?"
              rows={3}
              style={{
                width: '100%',
                padding: '8px 12px',
                background: 'var(--color-elevated)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-text-primary)',
                fontSize: '13px',
                fontFamily: 'inherit',
                outline: 'none',
                resize: 'vertical',
                lineHeight: 1.6,
              }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                style={{
                  width: '100%', padding: '7px 10px', background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: '13px', fontFamily: 'inherit', outline: 'none', cursor: 'pointer',
                }}
              >
                <option value="preference" style={{ background: '#15171A' }}>Preference</option>
                <option value="fact" style={{ background: '#15171A' }}>Fact</option>
                <option value="rule" style={{ background: '#15171A' }}>Rule</option>
                <option value="context" style={{ background: '#15171A' }}>Context</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Tags</label>
              <input
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                placeholder="work, coding..."
                style={{
                  width: '100%', padding: '7px 10px', background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: '13px', fontFamily: 'inherit', outline: 'none',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
