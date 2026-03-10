import React, { useState } from 'react';
import {
  Key,
  Cpu,
  MessageSquare,
  Database,
  Keyboard,
  Shield,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';
import { useAppStore } from '../../store/appStore';
import { MODELS } from '../../data/mockData';
import { ModelId } from '../../types';

const Section: React.FC<{ icon: React.ReactNode; title: string; description?: string; children: React.ReactNode }> = ({
  icon, title, description, children,
}) => (
  <div
    style={{
      background: 'var(--color-elevated)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-xl)',
      overflow: 'hidden',
      marginBottom: '1rem',
    }}
  >
    <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: description ? '3px' : 0 }}>
        <span style={{ color: 'var(--color-accent)' }}>{icon}</span>
        <h3 style={{ fontSize: '14px', fontWeight: 600 }}>{title}</h3>
      </div>
      {description && (
        <p style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginLeft: '24px' }}>
          {description}
        </p>
      )}
    </div>
    <div style={{ padding: '1rem 1.25rem' }}>{children}</div>
  </div>
);

const Row: React.FC<{ label: string; description?: string; children: React.ReactNode }> = ({
  label, description, children,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '1rem',
      padding: '10px 0',
      borderBottom: '1px solid var(--color-border)',
    }}
  >
    <div>
      <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--color-text-primary)', marginBottom: description ? '2px' : 0 }}>
        {label}
      </div>
      {description && (
        <div style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>{description}</div>
      )}
    </div>
    <div style={{ flexShrink: 0 }}>{children}</div>
  </div>
);

const Toggle: React.FC<{ value: boolean; onChange: (v: boolean) => void }> = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    style={{
      width: 40,
      height: 22,
      borderRadius: 'var(--radius-full)',
      background: value ? 'var(--color-accent)' : 'var(--color-panel)',
      border: `1px solid ${value ? 'var(--color-accent)' : 'var(--color-border)'}`,
      cursor: 'pointer',
      position: 'relative',
      transition: 'all var(--transition-base)',
      flexShrink: 0,
    }}
  >
    <div
      style={{
        width: 16,
        height: 16,
        borderRadius: '50%',
        background: 'white',
        position: 'absolute',
        top: '2px',
        left: value ? 'calc(100% - 18px)' : '2px',
        transition: 'left var(--transition-base)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
      }}
    />
  </button>
);

const SHORTCUTS = [
  { keys: ['⌘', 'K'], label: 'Command palette' },
  { keys: ['⌘', 'N'], label: 'New chat' },
  { keys: ['⌘', 'S'], label: 'Save / send message' },
  { keys: ['⌘', 'B'], label: 'Toggle sidebar' },
  { keys: ['⌘', 'P'], label: 'Toggle right panel' },
  { keys: ['Esc'], label: 'Close modal / cancel' },
  { keys: ['Shift', 'Enter'], label: 'New line in composer' },
];

export const SettingsTab: React.FC = () => {
  const { settings, updateSettings } = useAppStore();
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [savedKeys, setSavedKeys] = useState<Record<string, boolean>>({});

  const toggleShow = (key: string) =>
    setShowKeys((s) => ({ ...s, [key]: !s[key] }));

  const handleSaveKey = (provider: string) => {
    setSavedKeys((s) => ({ ...s, [provider]: true }));
    setTimeout(() => setSavedKeys((s) => ({ ...s, [provider]: false })), 2000);
  };

  return (
    <div
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '1.5rem',
        maxWidth: '720px',
        margin: '0 auto',
        width: '100%',
      }}
    >
      {/* API Keys */}
      <Section icon={<Key size={16} />} title="API Keys" description="Connect your AI provider accounts">
        {[
          { provider: 'anthropic', label: 'Anthropic', placeholder: 'sk-ant-...' },
          { provider: 'openai', label: 'OpenAI', placeholder: 'sk-...' },
          { provider: 'google', label: 'Google AI', placeholder: 'AI...' },
        ].map(({ provider, label, placeholder }) => (
          <Row key={provider} label={label} description={`For ${label} models`}>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <div style={{ position: 'relative' }}>
                <input
                  type={showKeys[provider] ? 'text' : 'password'}
                  value={settings.apiKeys[provider] ?? ''}
                  onChange={(e) =>
                    updateSettings({
                      apiKeys: { ...settings.apiKeys, [provider]: e.target.value },
                    })
                  }
                  placeholder={placeholder}
                  style={{
                    padding: '6px 32px 6px 10px',
                    background: 'var(--color-panel)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--color-text-primary)',
                    fontSize: '12px',
                    fontFamily: "'JetBrains Mono', monospace",
                    outline: 'none',
                    width: '200px',
                  }}
                />
                <button
                  onClick={() => toggleShow(provider)}
                  style={{
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--color-text-muted)',
                    padding: 0,
                    display: 'flex',
                  }}
                >
                  {showKeys[provider] ? <EyeOff size={12} /> : <Eye size={12} />}
                </button>
              </div>
              <button
                onClick={() => handleSaveKey(provider)}
                style={{
                  padding: '6px 12px',
                  background: savedKeys[provider] ? 'rgba(16,185,129,0.12)' : 'var(--color-accent-dim)',
                  border: `1px solid ${savedKeys[provider] ? 'rgba(16,185,129,0.2)' : 'rgba(124,156,255,0.2)'}`,
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  color: savedKeys[provider] ? 'var(--color-success)' : 'var(--color-accent)',
                  fontSize: '12px',
                  fontFamily: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {savedKeys[provider] ? <CheckCircle2 size={12} /> : null}
                {savedKeys[provider] ? 'Saved' : 'Save'}
              </button>
            </div>
          </Row>
        ))}
      </Section>

      {/* Model Defaults */}
      <Section icon={<Cpu size={16} />} title="Model Defaults" description="Default models for new conversations">
        <Row label="Default Chat Model">
          <select
            value={settings.defaultModelId}
            onChange={(e) => updateSettings({ defaultModelId: e.target.value as ModelId })}
            style={{
              padding: '6px 10px',
              background: 'var(--color-panel)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-text-primary)',
              fontSize: '12.5px',
              fontFamily: 'inherit',
              outline: 'none',
              cursor: 'pointer',
            }}
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id} style={{ background: '#15171A' }}>
                {m.name}
              </option>
            ))}
          </select>
        </Row>
      </Section>

      {/* Chat Behavior */}
      <Section icon={<MessageSquare size={16} />} title="Chat Behavior">
        <Row label="Send on Enter" description="Press Enter to send messages (Shift+Enter for new line)">
          <Toggle
            value={settings.sendOnEnter}
            onChange={(v) => updateSettings({ sendOnEnter: v })}
          />
        </Row>
        <Row label="Stream responses" description="Show AI responses as they're generated">
          <Toggle
            value={settings.streamingEnabled}
            onChange={(v) => updateSettings({ streamingEnabled: v })}
          />
        </Row>
        <Row label="Show token count" description="Display token usage in messages">
          <Toggle
            value={settings.showTokenCount}
            onChange={(v) => updateSettings({ showTokenCount: v })}
          />
        </Row>
        <Row label="Show timestamps" description="Show message timestamps in chat">
          <Toggle
            value={settings.showTimestamps}
            onChange={(v) => updateSettings({ showTimestamps: v })}
          />
        </Row>
        <Row label="Auto-save chats" description="Automatically save all conversations">
          <Toggle
            value={settings.autoSave}
            onChange={(v) => updateSettings({ autoSave: v })}
          />
        </Row>
      </Section>

      {/* Memory */}
      <Section icon={<Database size={16} />} title="Memory & Privacy">
        <Row label="Enable Memory" description="Allow Kayo to remember information across sessions">
          <Toggle
            value={settings.memoryEnabled}
            onChange={(v) => updateSettings({ memoryEnabled: v })}
          />
        </Row>
      </Section>

      {/* Keyboard Shortcuts */}
      <Section icon={<Keyboard size={16} />} title="Keyboard Shortcuts">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          {SHORTCUTS.map((shortcut) => (
            <div
              key={shortcut.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 0',
                borderBottom: '1px solid var(--color-border)',
              }}
            >
              <span style={{ fontSize: '13px', color: 'var(--color-text-secondary)' }}>
                {shortcut.label}
              </span>
              <div style={{ display: 'flex', gap: '4px' }}>
                {shortcut.keys.map((key) => (
                  <kbd
                    key={key}
                    style={{
                      padding: '2px 7px',
                      background: 'var(--color-panel)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '11px',
                      color: 'var(--color-text-secondary)',
                      fontFamily: 'inherit',
                    }}
                  >
                    {key}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <div style={{ textAlign: 'center', fontSize: '12px', color: 'var(--color-text-muted)', padding: '1rem 0 2rem' }}>
        Kayo Mark II · v0.1.0 · All data stored locally
      </div>
    </div>
  );
};
