import React, { useState } from 'react';
import { Agent, AgentTask, AgentTool, ModelId } from '../../types';
import { Modal } from '../shared/Modal';
import { MODELS } from '../../data/mockData';

interface AgentEditorProps {
  agent?: Agent;
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Partial<Agent>) => void;
}

const TASKS: { value: AgentTask; label: string }[] = [
  { value: 'general', label: 'General' },
  { value: 'coding', label: 'Coding' },
  { value: 'research', label: 'Research' },
  { value: 'writing', label: 'Writing' },
  { value: 'planning', label: 'Planning' },
  { value: 'analysis', label: 'Analysis' },
  { value: 'design', label: 'Design' },
  { value: 'automation', label: 'Automation' },
  { value: 'brainstorming', label: 'Brainstorming' },
  { value: 'debugging', label: 'Debugging' },
];

const TOOLS: { value: AgentTool; label: string }[] = [
  { value: 'web_search', label: 'Web Search' },
  { value: 'code_interpreter', label: 'Code Interpreter' },
  { value: 'image_generation', label: 'Image Generation' },
  { value: 'file_read', label: 'File Read' },
  { value: 'file_write', label: 'File Write' },
  { value: 'browser', label: 'Browser' },
  { value: 'memory', label: 'Memory' },
  { value: 'calculator', label: 'Calculator' },
];

const AGENT_COLORS = [
  '#7C9CFF', '#10B981', '#F59E0B', '#EC4899',
  '#8B5CF6', '#06B6D4', '#EF4444', '#84CC16',
];

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  background: 'var(--color-elevated)',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-md)',
  color: 'var(--color-text-primary)',
  fontSize: '13px',
  fontFamily: 'inherit',
  outline: 'none',
  transition: 'border-color var(--transition-fast)',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 500,
  color: 'var(--color-text-secondary)',
  marginBottom: '5px',
};

export const AgentEditor: React.FC<AgentEditorProps> = ({
  agent,
  isOpen,
  onClose,
  onSave,
}) => {
  const [form, setForm] = useState({
    name: agent?.name ?? '',
    description: agent?.description ?? '',
    systemPrompt: agent?.systemPrompt ?? '',
    task: (agent?.task ?? 'general') as AgentTask,
    modelId: (agent?.modelId ?? 'claude-sonnet-4-6') as ModelId,
    tools: agent?.tools ?? [],
    temperature: agent?.temperature ?? 0.7,
    color: agent?.color ?? '#7C9CFF',
    responseStyle: agent?.responseStyle ?? 'balanced',
    memoryBehavior: agent?.memoryBehavior ?? 'session',
  });

  const isEditing = !!agent;

  const handleSubmit = () => {
    if (!form.name.trim() || !form.description.trim()) return;
    onSave(form);
    onClose();
  };

  const toggleTool = (tool: AgentTool) => {
    setForm((f) => ({
      ...f,
      tools: f.tools.includes(tool)
        ? f.tools.filter((t) => t !== tool)
        : [...f.tools, tool],
    }));
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit ${agent.name}` : 'Create Agent'}
      width={600}
      footer={
        <>
          <button
            onClick={onClose}
            style={{
              padding: '7px 16px',
              background: 'transparent',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              color: 'var(--color-text-secondary)',
              fontSize: '13px',
              fontFamily: 'inherit',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            style={{
              padding: '7px 16px',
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
            {isEditing ? 'Save Changes' : 'Create Agent'}
          </button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Name & Color */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Name *</label>
            <input
              style={inputStyle}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Research Assistant"
              onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
            />
          </div>
          <div>
            <label style={labelStyle}>Color</label>
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', width: '120px' }}>
              {AGENT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setForm((f) => ({ ...f, color }))}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: color,
                    border: `2px solid ${form.color === color ? 'white' : 'transparent'}`,
                    cursor: 'pointer',
                    transition: 'all var(--transition-fast)',
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label style={labelStyle}>Description *</label>
          <input
            style={inputStyle}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Short description of what this agent does"
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
          />
        </div>

        {/* Task & Model */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Task Type</label>
            <select
              value={form.task}
              onChange={(e) => setForm((f) => ({ ...f, task: e.target.value as AgentTask }))}
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
            >
              {TASKS.map((t) => (
                <option key={t.value} value={t.value} style={{ background: '#15171A' }}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Model</label>
            <select
              value={form.modelId}
              onChange={(e) => setForm((f) => ({ ...f, modelId: e.target.value as ModelId }))}
              style={{ ...inputStyle, cursor: 'pointer' }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
            >
              {MODELS.map((m) => (
                <option key={m.id} value={m.id} style={{ background: '#15171A' }}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Response style & Memory */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div>
            <label style={labelStyle}>Response Style</label>
            <select
              value={form.responseStyle}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  responseStyle: e.target.value as 'concise' | 'balanced' | 'detailed',
                }))
              }
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="concise" style={{ background: '#15171A' }}>Concise</option>
              <option value="balanced" style={{ background: '#15171A' }}>Balanced</option>
              <option value="detailed" style={{ background: '#15171A' }}>Detailed</option>
            </select>
          </div>
          <div>
            <label style={labelStyle}>Memory</label>
            <select
              value={form.memoryBehavior}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  memoryBehavior: e.target.value as 'none' | 'session' | 'persistent',
                }))
              }
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="none" style={{ background: '#15171A' }}>None</option>
              <option value="session" style={{ background: '#15171A' }}>Session Only</option>
              <option value="persistent" style={{ background: '#15171A' }}>Persistent</option>
            </select>
          </div>
        </div>

        {/* Temperature */}
        <div>
          <label style={labelStyle}>
            Temperature{' '}
            <span style={{ color: 'var(--color-text-muted)', fontWeight: 400 }}>
              — creativity vs precision ({form.temperature.toFixed(1)})
            </span>
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={form.temperature}
            onChange={(e) =>
              setForm((f) => ({ ...f, temperature: parseFloat(e.target.value) }))
            }
            style={{ width: '100%', accentColor: 'var(--color-accent)' }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '10.5px',
              color: 'var(--color-text-muted)',
              marginTop: '4px',
            }}
          >
            <span>Precise (0.0)</span>
            <span>Creative (1.0)</span>
          </div>
        </div>

        {/* Tools */}
        <div>
          <label style={labelStyle}>Tools</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {TOOLS.map((tool) => {
              const selected = form.tools.includes(tool.value);
              return (
                <button
                  key={tool.value}
                  onClick={() => toggleTool(tool.value)}
                  style={{
                    padding: '4px 10px',
                    background: selected ? 'var(--color-accent-dim)' : 'var(--color-elevated)',
                    border: `1px solid ${selected ? 'rgba(124,156,255,0.25)' : 'var(--color-border)'}`,
                    borderRadius: 'var(--radius-full)',
                    cursor: 'pointer',
                    color: selected ? 'var(--color-accent)' : 'var(--color-text-muted)',
                    fontSize: '12px',
                    fontFamily: 'inherit',
                    fontWeight: selected ? 500 : 400,
                    transition: 'all var(--transition-fast)',
                  }}
                >
                  {tool.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* System Prompt */}
        <div>
          <label style={labelStyle}>System Instructions</label>
          <textarea
            value={form.systemPrompt}
            onChange={(e) => setForm((f) => ({ ...f, systemPrompt: e.target.value }))}
            placeholder="Define how this agent should behave, what it should focus on, its communication style..."
            rows={5}
            style={{
              ...inputStyle,
              resize: 'vertical',
              lineHeight: 1.6,
            }}
            onFocus={(e) => (e.target.style.borderColor = 'var(--color-accent)')}
            onBlur={(e) => (e.target.style.borderColor = 'var(--color-border)')}
          />
        </div>
      </div>
    </Modal>
  );
};
