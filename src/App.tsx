import React, { useEffect } from 'react';
import { useAppStore } from './store/appStore';
import { SidebarNav } from './components/layout/SidebarNav';
import { TopBar } from './components/layout/TopBar';
import { CommandPalette } from './components/layout/CommandPalette';
import { ChatTab } from './components/chat/ChatTab';
import { AgentsTab } from './components/agents/AgentsTab';
import { HistoryTab } from './components/history/HistoryTab';
import { VibeCodeTab } from './components/vibecode/VibeCodeTab';
import { MemoryTab } from './components/memory/MemoryTab';
import { FilesTab } from './components/files/FilesTab';
import { PromptsTab } from './components/prompts/PromptsTab';
import { SettingsTab } from './components/settings/SettingsTab';
import { ToastContainer } from './components/shared/Toast';

const TABS: Record<string, React.ReactNode> = {
  chat: <ChatTab />,
  agents: <AgentsTab />,
  history: <HistoryTab />,
  vibecode: <VibeCodeTab />,
  memory: <MemoryTab />,
  files: <FilesTab />,
  prompts: <PromptsTab />,
  settings: <SettingsTab />,
};

function App() {
  const { activeTab, setCommandPaletteOpen } = useAppStore();

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [setCommandPaletteOpen]);

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        width: '100vw',
        background: 'var(--color-bg)',
        overflow: 'hidden',
      }}
    >
      {/* Sidebar */}
      <SidebarNav />

      {/* Main content */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minWidth: 0,
        }}
      >
        {/* Top bar */}
        <TopBar />

        {/* Tab content */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            overflow: 'hidden',
            background: 'var(--color-bg)',
          }}
        >
          {TABS[activeTab]}
        </div>
      </div>

      {/* Overlays */}
      <CommandPalette />
      <ToastContainer />
    </div>
  );
}

export default App;
