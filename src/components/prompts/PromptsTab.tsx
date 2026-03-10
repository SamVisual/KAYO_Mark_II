import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Plus,
  Star,
  Copy,
  Trash2,
  Edit3,
  Check,
  Tag,
  TrendingUp,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { PromptPreset } from '../../types';
import { Badge } from '../shared/Badge';
import { EmptyState } from '../shared/EmptyState';
import { Modal } from '../shared/Modal';
import { formatDistanceToNow } from 'date-fns';

const CATEGORIES = ['all', 'coding', 'writing', 'research', 'analysis', 'creative', 'other'];

const CATEGORY_COLOR: Record<string, string> = {
  coding: '#10B981',
  writing: '#EC4899',
  research: '#F59E0B',
  analysis: '#8B5CF6',
  creative: '#06B6D4',
  other: '#6B7280',
};

export const PromptsTab: React.FC = () => {
  const { presets, createPreset, updatePreset, deletePreset } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [isEditing, setIsEditing] = useState(false);
  const [editingPreset, setEditingPreset] = useState<PromptPreset | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'other',
    tags: '',
  });

  const filtered = presets.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = category === 'all' || p.category === category;
    return matchesSearch && matchesCategory;
  });

  const handleEdit = (preset: PromptPreset) => {
    setEditingPreset(preset);
    setForm({
      title: preset.title,
      content: preset.content,
      category: preset.category,
      tags: preset.tags.join(', '),
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.content.trim()) return;
    const tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
    if (editingPreset) {
      updatePreset(editingPreset.id, { ...form, category: form.category as PromptPreset['category'], tags });
    } else {
      createPreset({ title: form.title, content: form.content, category: form.category as PromptPreset['category'], tags, isFavorite: false });
    }
    setIsEditing(false);
    setEditingPreset(null);
    setForm({ title: '', content: '', category: 'other', tags: '' });
  };

  const handleCopy = (preset: PromptPreset) => {
    navigator.clipboard.writeText(preset.content);
    setCopiedId(preset.id);
    setTimeout(() => setCopiedId(null), 2000);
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
            placeholder="Search prompts..."
            style={{
              width: '100%', padding: '7px 12px 7px 30px', background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: '13px', fontFamily: 'inherit', outline: 'none',
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
          />
        </div>

        <div style={{ display: 'flex', gap: '4px' }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '5px 10px',
                background: category === cat ? 'var(--color-surface-active)' : 'transparent',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                cursor: 'pointer',
                color: category === cat ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                fontSize: '12px',
                fontFamily: 'inherit',
                fontWeight: category === cat ? 500 : 400,
                textTransform: 'capitalize',
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
          {filtered.length} preset{filtered.length !== 1 ? 's' : ''}
        </span>

        <button
          onClick={() => { setIsEditing(true); setEditingPreset(null); setForm({ title: '', content: '', category: 'other', tags: '' }); }}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px', background: 'var(--color-accent)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: '#0B0B0C', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit',
          }}
        >
          <Plus size={13} />
          New Preset
        </button>
      </div>

      {/* Grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem 1.5rem' }}>
        {filtered.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={22} />}
            title="No presets found"
            description="Create reusable prompt templates to speed up your workflow."
            action={
              <button
                onClick={() => setIsEditing(true)}
                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', background: 'var(--color-accent)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: '#0B0B0C', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}
              >
                <Plus size={13} />
                Create Preset
              </button>
            }
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '10px' }}>
            {filtered.map((preset) => (
              <div
                key={preset.id}
                style={{
                  background: 'var(--color-elevated)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 'var(--radius-xl)',
                  padding: '1rem 1.125rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                  transition: 'all var(--transition-fast)',
                  position: 'relative',
                  overflow: 'hidden',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border-hover)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--color-border)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                {/* Color accent */}
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '2px',
                    background: CATEGORY_COLOR[preset.category] ?? '#6B7280',
                    opacity: 0.6,
                  }}
                />

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                      <h4 style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        {preset.title}
                      </h4>
                      {preset.isFavorite && (
                        <Star size={11} fill="var(--color-warning)" color="var(--color-warning)" />
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      <Badge
                        variant="muted"
                        size="sm"
                      >
                        <span style={{ color: CATEGORY_COLOR[preset.category] ?? '#6B7280', marginRight: 3 }}>●</span>
                        {preset.category}
                      </Badge>
                      {preset.tags.slice(0, 2).map((tag) => (
                        <Badge key={tag} variant="muted" size="sm">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '3px', flexShrink: 0 }}>
                    <button
                      onClick={() => updatePreset(preset.id, { isFavorite: !preset.isFavorite })}
                      style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: preset.isFavorite ? 'var(--color-warning)' : 'var(--color-text-muted)', display: 'flex' }}
                    >
                      <Star size={12} fill={preset.isFavorite ? 'var(--color-warning)' : 'none'} />
                    </button>
                    <button
                      onClick={() => handleEdit(preset)}
                      style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex' }}
                    >
                      <Edit3 size={12} />
                    </button>
                    <button
                      onClick={() => deletePreset(preset.id)}
                      style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-error)', display: 'flex', opacity: 0.7 }}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Preview */}
                <p
                  style={{
                    fontSize: '12.5px',
                    color: 'var(--color-text-muted)',
                    lineHeight: 1.55,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    fontStyle: 'italic',
                  }}
                >
                  "{preset.content.slice(0, 120)}{preset.content.length > 120 ? '...' : ''}"
                </p>

                {/* Footer */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '8px', borderTop: '1px solid var(--color-border)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                    <TrendingUp size={10} />
                    {preset.usageCount} uses
                  </span>
                  <div style={{ flex: 1 }} />
                  <button
                    onClick={() => handleCopy(preset)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '4px 10px',
                      background: copiedId === preset.id ? 'rgba(16,185,129,0.1)' : 'var(--color-panel)',
                      border: `1px solid ${copiedId === preset.id ? 'rgba(16,185,129,0.2)' : 'var(--color-border)'}`,
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      color: copiedId === preset.id ? 'var(--color-success)' : 'var(--color-text-muted)',
                      fontSize: '12px',
                      fontFamily: 'inherit',
                      transition: 'all var(--transition-fast)',
                    }}
                  >
                    {copiedId === preset.id ? <Check size={11} /> : <Copy size={11} />}
                    {copiedId === preset.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditing}
        onClose={() => { setIsEditing(false); setEditingPreset(null); }}
        title={editingPreset ? 'Edit Preset' : 'New Prompt Preset'}
        width={560}
        footer={
          <>
            <button
              onClick={() => { setIsEditing(false); setEditingPreset(null); }}
              style={{ padding: '7px 14px', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: 'var(--color-text-secondary)', fontSize: '13px', fontFamily: 'inherit' }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              style={{ padding: '7px 14px', background: 'var(--color-accent)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', color: '#0B0B0C', fontSize: '13px', fontWeight: 600, fontFamily: 'inherit' }}
            >
              {editingPreset ? 'Save Changes' : 'Create Preset'}
            </button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Title *</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g. Code Review"
              style={{ width: '100%', padding: '8px 12px', background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: '13px', fontFamily: 'inherit', outline: 'none' }}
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
                style={{ width: '100%', padding: '7px 10px', background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: '13px', fontFamily: 'inherit', outline: 'none', cursor: 'pointer' }}
              >
                {['coding', 'writing', 'research', 'analysis', 'creative', 'other'].map((c) => (
                  <option key={c} value={c} style={{ background: '#15171A', textTransform: 'capitalize' }}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Tags</label>
              <input
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                placeholder="review, quality..."
                style={{ width: '100%', padding: '7px 10px', background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: '13px', fontFamily: 'inherit', outline: 'none' }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
              />
            </div>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 500, color: 'var(--color-text-secondary)', marginBottom: '5px' }}>Prompt Content *</label>
            <textarea
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="Write your prompt template here..."
              rows={6}
              style={{ width: '100%', padding: '8px 12px', background: 'var(--color-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', fontSize: '13px', fontFamily: 'inherit', outline: 'none', resize: 'vertical', lineHeight: 1.6 }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
