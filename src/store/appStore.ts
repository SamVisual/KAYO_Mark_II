import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  TabId,
  Chat,
  Message,
  Agent,
  VibeCodeSession,
  MemoryEntry,
  FileEntry,
  PromptPreset,
  AppSettings,
  ModelId,
} from '../types';
import {
  INITIAL_CHATS,
  INITIAL_AGENTS,
  INITIAL_VIBE_SESSIONS,
  INITIAL_VIBE_PROJECTS,
  INITIAL_MEMORY,
  INITIAL_FILES,
  INITIAL_PRESETS,
  DEFAULT_SETTINGS,
} from '../data/mockData';
import { VibeCodeProject } from '../types';

interface AppStore {
  // Navigation
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;

  // Sidebar
  isSidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // Right panel
  isRightPanelOpen: boolean;
  toggleRightPanel: () => void;
  setRightPanelOpen: (open: boolean) => void;

  // Command palette
  isCommandPaletteOpen: boolean;
  setCommandPaletteOpen: (open: boolean) => void;

  // Chats
  chats: Chat[];
  activeChatId: string | null;
  isGenerating: boolean;
  setActiveChat: (chatId: string | null) => void;
  createNewChat: () => void;
  deleteChat: (chatId: string) => void;
  updateChat: (chatId: string, updates: Partial<Chat>) => void;
  sendMessage: (chatId: string, content: string) => void;
  stopGeneration: () => void;

  // Agents
  agents: Agent[];
  createAgent: (agent: Omit<Agent, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>) => void;
  updateAgent: (agentId: string, updates: Partial<Agent>) => void;
  deleteAgent: (agentId: string) => void;
  duplicateAgent: (agentId: string) => void;

  // Vibe Code
  vibeSessions: VibeCodeSession[];
  vibeProjects: VibeCodeProject[];
  activeVibeSessionId: string | null;
  setActiveVibeSession: (sessionId: string | null) => void;
  createVibeSession: (projectId?: string) => void;
  sendVibeMessage: (sessionId: string, content: string) => void;

  // Memory
  memoryEntries: MemoryEntry[];
  addMemoryEntry: (entry: Omit<MemoryEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateMemoryEntry: (id: string, updates: Partial<MemoryEntry>) => void;
  deleteMemoryEntry: (id: string) => void;

  // Files
  files: FileEntry[];
  deleteFile: (id: string) => void;

  // Prompts
  presets: PromptPreset[];
  createPreset: (preset: Omit<PromptPreset, 'id' | 'createdAt' | 'updatedAt' | 'usageCount'>) => void;
  updatePreset: (id: string, updates: Partial<PromptPreset>) => void;
  deletePreset: (id: string) => void;

  // Settings
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;

  // Notifications
  notifications: { id: string; message: string; type: 'success' | 'error' | 'info' }[];
  addNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeNotification: (id: string) => void;
}

let generationTimer: ReturnType<typeof setTimeout> | null = null;

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // ─── Navigation ──────────────────────────────────────────────────────────
      activeTab: 'chat',
      setActiveTab: (tab) => set({ activeTab: tab }),

      // ─── Sidebar ─────────────────────────────────────────────────────────────
      isSidebarCollapsed: false,
      toggleSidebar: () =>
        set((s) => ({ isSidebarCollapsed: !s.isSidebarCollapsed })),

      // ─── Right panel ─────────────────────────────────────────────────────────
      isRightPanelOpen: true,
      toggleRightPanel: () =>
        set((s) => ({ isRightPanelOpen: !s.isRightPanelOpen })),
      setRightPanelOpen: (open) => set({ isRightPanelOpen: open }),

      // ─── Command palette ──────────────────────────────────────────────────────
      isCommandPaletteOpen: false,
      setCommandPaletteOpen: (open) => set({ isCommandPaletteOpen: open }),

      // ─── Chats ────────────────────────────────────────────────────────────────
      chats: INITIAL_CHATS,
      activeChatId: null,
      isGenerating: false,

      setActiveChat: (chatId) => {
        set({ activeChatId: chatId });
        if (chatId) {
          set({ activeTab: 'chat' });
        }
      },

      createNewChat: () => {
        const newChat: Chat = {
          id: `chat-${Date.now()}`,
          title: 'New Chat',
          messages: [],
          modelId: get().settings.defaultModelId,
          agentId: get().settings.defaultAgentId,
          isPinned: false,
          isFavorite: false,
          isArchived: false,
          tags: [],
          createdAt: new Date(),
          updatedAt: new Date(),
          tokenCount: 0,
        };
        set((s) => ({
          chats: [newChat, ...s.chats],
          activeChatId: newChat.id,
          activeTab: 'chat',
        }));
      },

      deleteChat: (chatId) =>
        set((s) => ({
          chats: s.chats.filter((c) => c.id !== chatId),
          activeChatId: s.activeChatId === chatId ? null : s.activeChatId,
        })),

      updateChat: (chatId, updates) =>
        set((s) => ({
          chats: s.chats.map((c) =>
            c.id === chatId ? { ...c, ...updates, updatedAt: new Date() } : c
          ),
        })),

      sendMessage: (chatId, content) => {
        if (!content.trim()) return;

        const userMessage: Message = {
          id: `msg-${Date.now()}`,
          role: 'user',
          content,
          status: 'done',
          createdAt: new Date(),
          tokens: Math.floor(content.length / 4),
        };

        const assistantMessage: Message = {
          id: `msg-${Date.now()}-ai`,
          role: 'assistant',
          content: '',
          status: 'streaming',
          createdAt: new Date(),
          isThinking: true,
        };

        set((s) => ({
          chats: s.chats.map((c) => {
            if (c.id !== chatId) return c;
            const isNew = c.messages.length === 0;
            return {
              ...c,
              title: isNew ? content.slice(0, 50) : c.title,
              messages: [...c.messages, userMessage, assistantMessage],
              updatedAt: new Date(),
            };
          }),
          isGenerating: true,
        }));

        if (generationTimer) clearTimeout(generationTimer);

        const responses = [
          `I understand your question about **${content.slice(0, 30)}...**

Here's a thorough response:

This is a simulated streaming response from the AI. In a real implementation, this would connect to an actual LLM API and stream tokens in real-time.

**Key points to consider:**
- First important aspect to address
- Second consideration with technical details
- Third practical recommendation

\`\`\`typescript
// Example code output
const example = {
  topic: "${content.slice(0, 20)}",
  response: "structured and helpful",
};
\`\`\`

Let me know if you'd like me to elaborate on any of these points.`,
          `Great question! Let me break this down for you.

**Analysis:**

${content.slice(0, 40)} is an interesting topic. Here's what I know about it:

1. **Background context** — This involves understanding the fundamental principles at play
2. **Current state** — Based on available information, the situation looks like this
3. **Recommendations** — Given all factors, here's what I'd suggest

Is there a specific aspect you'd like to dive deeper into?`,
          `I can help with that. Here's my response:

The core of what you're asking about relates to a few key principles. Let me walk you through them systematically.

First, consider the high-level architecture. Then we'll look at implementation details and potential edge cases.

**Summary:** This approach gives you the best balance of performance, maintainability, and scalability.`,
        ];

        const responseText = responses[Math.floor(Math.random() * responses.length)];
        let charIndex = 0;

        const streamChar = () => {
          if (charIndex >= responseText.length) {
            set((s) => ({
              chats: s.chats.map((c) => {
                if (c.id !== chatId) return c;
                return {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMessage.id
                      ? { ...m, status: 'done' as const, isThinking: false, tokens: Math.floor(responseText.length / 4) }
                      : m
                  ),
                };
              }),
              isGenerating: false,
            }));
            return;
          }

          const chunk = responseText.slice(0, charIndex + 3);
          charIndex += 3;

          set((s) => ({
            chats: s.chats.map((c) => {
              if (c.id !== chatId) return c;
              return {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === assistantMessage.id
                    ? { ...m, content: chunk, status: 'streaming' as const, isThinking: false }
                    : m
                ),
              };
            }),
          }));

          generationTimer = setTimeout(streamChar, 20);
        };

        setTimeout(streamChar, 800);
      },

      stopGeneration: () => {
        if (generationTimer) clearTimeout(generationTimer);
        const { activeChatId, chats } = get();
        if (!activeChatId) return;
        set({
          isGenerating: false,
          chats: chats.map((c) => {
            if (c.id !== activeChatId) return c;
            return {
              ...c,
              messages: c.messages.map((m) =>
                m.status === 'streaming' ? { ...m, status: 'done' as const, isThinking: false } : m
              ),
            };
          }),
        });
      },

      // ─── Agents ───────────────────────────────────────────────────────────────
      agents: INITIAL_AGENTS,

      createAgent: (agentData) => {
        const newAgent: Agent = {
          ...agentData,
          id: `agent-${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date(),
          usageCount: 0,
        };
        set((s) => ({ agents: [...s.agents, newAgent] }));
      },

      updateAgent: (agentId, updates) =>
        set((s) => ({
          agents: s.agents.map((a) =>
            a.id === agentId ? { ...a, ...updates, updatedAt: new Date() } : a
          ),
        })),

      deleteAgent: (agentId) =>
        set((s) => ({ agents: s.agents.filter((a) => a.id !== agentId) })),

      duplicateAgent: (agentId) => {
        const agent = get().agents.find((a) => a.id === agentId);
        if (!agent) return;
        const duplicate: Agent = {
          ...agent,
          id: `agent-${Date.now()}`,
          name: `${agent.name} (Copy)`,
          createdAt: new Date(),
          updatedAt: new Date(),
          usageCount: 0,
        };
        set((s) => ({ agents: [...s.agents, duplicate] }));
      },

      // ─── Vibe Code ────────────────────────────────────────────────────────────
      vibeSessions: INITIAL_VIBE_SESSIONS,
      vibeProjects: INITIAL_VIBE_PROJECTS,
      activeVibeSessionId: 'vs-1',

      setActiveVibeSession: (sessionId) => set({ activeVibeSessionId: sessionId }),

      createVibeSession: (projectId) => {
        const project = projectId
          ? get().vibeProjects.find((p) => p.id === projectId)
          : undefined;
        const newSession: VibeCodeSession = {
          id: `vs-${Date.now()}`,
          title: 'New Coding Session',
          projectId,
          projectName: project?.name,
          messages: [],
          modelId: 'claude-opus-4-6',
          contextFiles: project?.files.slice(0, 3) || [],
          language: 'typescript',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((s) => ({
          vibeSessions: [newSession, ...s.vibeSessions],
          activeVibeSessionId: newSession.id,
        }));
      },

      sendVibeMessage: (sessionId, content) => {
        if (!content.trim()) return;

        const userMessage: Message = {
          id: `vm-${Date.now()}`,
          role: 'user',
          content,
          status: 'done',
          createdAt: new Date(),
        };

        const assistantMessage: Message = {
          id: `vm-${Date.now()}-ai`,
          role: 'assistant',
          content: '',
          status: 'streaming',
          createdAt: new Date(),
          isThinking: true,
        };

        set((s) => ({
          vibeSessions: s.vibeSessions.map((vs) => {
            if (vs.id !== sessionId) return vs;
            return {
              ...vs,
              title: vs.messages.length === 0 ? content.slice(0, 50) : vs.title,
              messages: [...vs.messages, userMessage, assistantMessage],
              updatedAt: new Date(),
            };
          }),
          isGenerating: true,
        }));

        const codeResponse = `Here's my implementation:

\`\`\`typescript
// ${content.slice(0, 30)}.ts
import { useState, useEffect } from 'react';

interface Config {
  enabled: boolean;
  options: Record<string, unknown>;
}

export const useFeature = (config: Config) => {
  const [state, setState] = useState<null | string>(null);

  useEffect(() => {
    if (!config.enabled) return;
    // Initialize feature
    setState('initialized');

    return () => {
      setState(null);
    };
  }, [config.enabled]);

  return { state, isReady: state !== null };
};
\`\`\`

**What this does:**
1. Manages feature state with TypeScript generics
2. Handles cleanup on unmount automatically
3. Reactive to config changes

**Next steps:**
- Add error boundary
- Write unit tests
- Connect to your data layer

Want me to generate the test file?`;

        let charIndex = 0;
        const streamChar = () => {
          if (charIndex >= codeResponse.length) {
            set((s) => ({
              vibeSessions: s.vibeSessions.map((vs) => {
                if (vs.id !== sessionId) return vs;
                return {
                  ...vs,
                  messages: vs.messages.map((m) =>
                    m.id === assistantMessage.id
                      ? { ...m, status: 'done' as const, isThinking: false, tokens: Math.floor(codeResponse.length / 4) }
                      : m
                  ),
                };
              }),
              isGenerating: false,
            }));
            return;
          }

          const chunk = codeResponse.slice(0, charIndex + 3);
          charIndex += 3;

          set((s) => ({
            vibeSessions: s.vibeSessions.map((vs) => {
              if (vs.id !== sessionId) return vs;
              return {
                ...vs,
                messages: vs.messages.map((m) =>
                  m.id === assistantMessage.id
                    ? { ...m, content: chunk, status: 'streaming' as const, isThinking: false }
                    : m
                ),
              };
            }),
          }));

          generationTimer = setTimeout(streamChar, 20);
        };
        setTimeout(streamChar, 600);
      },

      // ─── Memory ───────────────────────────────────────────────────────────────
      memoryEntries: INITIAL_MEMORY,

      addMemoryEntry: (entryData) => {
        const newEntry: MemoryEntry = {
          ...entryData,
          id: `mem-${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        set((s) => ({ memoryEntries: [newEntry, ...s.memoryEntries] }));
      },

      updateMemoryEntry: (id, updates) =>
        set((s) => ({
          memoryEntries: s.memoryEntries.map((m) =>
            m.id === id ? { ...m, ...updates, updatedAt: new Date() } : m
          ),
        })),

      deleteMemoryEntry: (id) =>
        set((s) => ({ memoryEntries: s.memoryEntries.filter((m) => m.id !== id) })),

      // ─── Files ────────────────────────────────────────────────────────────────
      files: INITIAL_FILES,
      deleteFile: (id) =>
        set((s) => ({ files: s.files.filter((f) => f.id !== id) })),

      // ─── Prompts ──────────────────────────────────────────────────────────────
      presets: INITIAL_PRESETS,

      createPreset: (presetData) => {
        const newPreset: PromptPreset = {
          ...presetData,
          id: `preset-${Date.now()}`,
          createdAt: new Date(),
          updatedAt: new Date(),
          usageCount: 0,
        };
        set((s) => ({ presets: [newPreset, ...s.presets] }));
      },

      updatePreset: (id, updates) =>
        set((s) => ({
          presets: s.presets.map((p) =>
            p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p
          ),
        })),

      deletePreset: (id) =>
        set((s) => ({ presets: s.presets.filter((p) => p.id !== id) })),

      // ─── Settings ─────────────────────────────────────────────────────────────
      settings: DEFAULT_SETTINGS,
      updateSettings: (updates) =>
        set((s) => ({ settings: { ...s.settings, ...updates } })),

      // ─── Notifications ────────────────────────────────────────────────────────
      notifications: [],
      addNotification: (message, type = 'info') => {
        const id = `notif-${Date.now()}`;
        set((s) => ({
          notifications: [...s.notifications, { id, message, type }],
        }));
        setTimeout(() => {
          set((s) => ({
            notifications: s.notifications.filter((n) => n.id !== id),
          }));
        }, 3500);
      },
      removeNotification: (id) =>
        set((s) => ({
          notifications: s.notifications.filter((n) => n.id !== id),
        })),
    }),
    {
      name: 'kayo-app-state',
      partialize: (state) => ({
        settings: state.settings,
        isSidebarCollapsed: state.isSidebarCollapsed,
        isRightPanelOpen: state.isRightPanelOpen,
      }),
    }
  )
);

// Install zustand
export {};
