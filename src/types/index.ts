// ─── Core Data Types ─────────────────────────────────────────────────────────

export type TabId =
  | 'chat'
  | 'agents'
  | 'history'
  | 'vibecode'
  | 'memory'
  | 'files'
  | 'prompts'
  | 'settings';

export type MessageRole = 'user' | 'assistant' | 'system' | 'tool';
export type MessageStatus = 'sending' | 'streaming' | 'done' | 'error';

export interface CodeBlock {
  language: string;
  code: string;
  filename?: string;
}

export interface MessageAttachment {
  id: string;
  name: string;
  type: 'file' | 'image' | 'code';
  size?: number;
  url?: string;
  mimeType?: string;
}

export interface ToolCall {
  id: string;
  name: string;
  status: 'running' | 'done' | 'error';
  input?: Record<string, unknown>;
  output?: string;
}

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  createdAt: Date;
  attachments?: MessageAttachment[];
  codeBlocks?: CodeBlock[];
  toolCalls?: ToolCall[];
  tokens?: number;
  model?: string;
  isThinking?: boolean;
}

export type ModelId =
  | 'claude-opus-4-6'
  | 'claude-sonnet-4-6'
  | 'claude-haiku-4-5'
  | 'gpt-4o'
  | 'gpt-4o-mini'
  | 'gemini-2-pro'
  | 'o3';

export interface Model {
  id: ModelId;
  name: string;
  provider: 'anthropic' | 'openai' | 'google';
  description: string;
  badge?: 'fast' | 'powerful' | 'coding' | 'reasoning';
  contextWindow: number;
  isDefault?: boolean;
}

export type AgentTask =
  | 'research'
  | 'writing'
  | 'coding'
  | 'planning'
  | 'analysis'
  | 'design'
  | 'automation'
  | 'brainstorming'
  | 'debugging'
  | 'general';

export type AgentTool =
  | 'web_search'
  | 'code_interpreter'
  | 'image_generation'
  | 'file_read'
  | 'file_write'
  | 'browser'
  | 'memory'
  | 'calculator';

export interface Agent {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  task: AgentTask;
  modelId: ModelId;
  tools: AgentTool[];
  temperature: number;
  color: string;
  icon: string;
  isActive: boolean;
  isFavorite: boolean;
  category: 'standard' | 'custom' | 'template';
  responseStyle: 'concise' | 'balanced' | 'detailed';
  memoryBehavior: 'none' | 'session' | 'persistent';
  defaultPromptStarters?: string[];
  createdAt: Date;
  updatedAt: Date;
  lastUsed?: Date;
  usageCount: number;
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  modelId: ModelId;
  agentId?: string;
  projectId?: string;
  isPinned: boolean;
  isFavorite: boolean;
  isArchived: boolean;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  tokenCount?: number;
  contextWindow?: number;
}

export type VibeCodeLanguage =
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'rust'
  | 'go'
  | 'java'
  | 'css'
  | 'html'
  | 'sql'
  | 'bash'
  | 'json'
  | 'yaml';

export interface VibeCodeFile {
  id: string;
  name: string;
  path: string;
  language: VibeCodeLanguage;
  content?: string;
  lastModified: Date;
}

export interface VibeCodeProject {
  id: string;
  name: string;
  description: string;
  files: VibeCodeFile[];
  framework?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface VibeCodeSession {
  id: string;
  title: string;
  projectId?: string;
  projectName?: string;
  messages: Message[];
  modelId: ModelId;
  contextFiles: VibeCodeFile[];
  language?: VibeCodeLanguage;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemoryEntry {
  id: string;
  content: string;
  category: 'preference' | 'fact' | 'rule' | 'context';
  isActive: boolean;
  source: 'manual' | 'auto';
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
}

export interface FileEntry {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  type: 'document' | 'image' | 'code' | 'data' | 'other';
  url?: string;
  linkedChatIds?: string[];
  uploadedAt: Date;
  lastAccessed?: Date;
  tags: string[];
}

export interface PromptPreset {
  id: string;
  title: string;
  content: string;
  category: 'writing' | 'coding' | 'research' | 'analysis' | 'creative' | 'other';
  tags: string[];
  isFavorite: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppSettings {
  theme: 'dark';
  defaultModelId: ModelId;
  defaultAgentId?: string;
  apiKeys: Record<string, string>;
  sendOnEnter: boolean;
  showTokenCount: boolean;
  showTimestamps: boolean;
  sidebarCollapsed: boolean;
  rightPanelOpen: boolean;
  language: string;
  memoryEnabled: boolean;
  autoSave: boolean;
  streamingEnabled: boolean;
}

export interface AppState {
  activeTab: TabId;
  activeChat: Chat | null;
  activeChatId: string | null;
  activeVibeSession: VibeCodeSession | null;
  settings: AppSettings;
  isSidebarCollapsed: boolean;
  isRightPanelOpen: boolean;
  isCommandPaletteOpen: boolean;
  isGenerating: boolean;
}
