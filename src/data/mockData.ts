import {
  Agent,
  Chat,
  Message,
  Model,
  VibeCodeSession,
  VibeCodeProject,
  MemoryEntry,
  FileEntry,
  PromptPreset,
  AppSettings,
} from '../types';

// ─── Models ──────────────────────────────────────────────────────────────────

export const MODELS: Model[] = [
  {
    id: 'claude-opus-4-6',
    name: 'Claude Opus',
    provider: 'anthropic',
    description: 'Most powerful model for complex tasks',
    badge: 'powerful',
    contextWindow: 200000,
    isDefault: true,
  },
  {
    id: 'claude-sonnet-4-6',
    name: 'Claude Sonnet',
    provider: 'anthropic',
    description: 'Balanced speed and intelligence',
    badge: 'fast',
    contextWindow: 200000,
  },
  {
    id: 'claude-haiku-4-5',
    name: 'Claude Haiku',
    provider: 'anthropic',
    description: 'Fastest, lightest model for quick tasks',
    badge: 'fast',
    contextWindow: 200000,
  },
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    provider: 'openai',
    description: 'OpenAI flagship multimodal model',
    badge: 'powerful',
    contextWindow: 128000,
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    provider: 'openai',
    description: 'Efficient and capable for everyday tasks',
    badge: 'fast',
    contextWindow: 128000,
  },
  {
    id: 'o3',
    name: 'o3',
    provider: 'openai',
    description: 'Advanced reasoning model',
    badge: 'reasoning',
    contextWindow: 200000,
  },
];

// ─── Agents ──────────────────────────────────────────────────────────────────

export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'agent-1',
    name: 'Aria',
    description: 'General-purpose assistant with broad knowledge',
    systemPrompt:
      'You are Aria, a highly capable general-purpose AI assistant. You are helpful, accurate, and concise. You approach problems methodically and always aim to provide actionable insights.',
    task: 'general',
    modelId: 'claude-sonnet-4-6',
    tools: ['web_search', 'calculator', 'memory'],
    temperature: 0.7,
    color: '#7C9CFF',
    icon: 'Sparkles',
    isActive: true,
    isFavorite: true,
    category: 'standard',
    responseStyle: 'balanced',
    memoryBehavior: 'session',
    defaultPromptStarters: [
      'Help me brainstorm ideas for...',
      'Summarize this for me:',
      'What are the pros and cons of...',
    ],
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-03-10'),
    lastUsed: new Date('2024-03-09'),
    usageCount: 142,
  },
  {
    id: 'agent-2',
    name: 'CodeX',
    description: 'Senior full-stack engineer for complex coding tasks',
    systemPrompt:
      'You are CodeX, an expert full-stack engineer with 15+ years of experience. You write clean, efficient, well-documented code. You prioritize readability, performance, and security. You always explain your decisions.',
    task: 'coding',
    modelId: 'claude-opus-4-6',
    tools: ['code_interpreter', 'file_read', 'file_write'],
    temperature: 0.3,
    color: '#10B981',
    icon: 'Code2',
    isActive: true,
    isFavorite: true,
    category: 'standard',
    responseStyle: 'detailed',
    memoryBehavior: 'session',
    defaultPromptStarters: [
      'Review this code for issues:',
      'Build a React component that...',
      'Debug this error:',
      'Optimize this function:',
    ],
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-03-08'),
    lastUsed: new Date('2024-03-10'),
    usageCount: 287,
  },
  {
    id: 'agent-3',
    name: 'Sage',
    description: 'Deep research analyst and knowledge synthesizer',
    systemPrompt:
      'You are Sage, an expert research analyst. You excel at synthesizing complex information, identifying patterns, and providing thorough, well-cited analysis. You approach every question with intellectual rigor.',
    task: 'research',
    modelId: 'claude-opus-4-6',
    tools: ['web_search', 'browser', 'memory'],
    temperature: 0.5,
    color: '#F59E0B',
    icon: 'BookOpen',
    isActive: true,
    isFavorite: false,
    category: 'standard',
    responseStyle: 'detailed',
    memoryBehavior: 'persistent',
    defaultPromptStarters: [
      'Research the current state of...',
      'Compare and contrast...',
      'What does the data say about...',
    ],
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-03-01'),
    lastUsed: new Date('2024-03-07'),
    usageCount: 64,
  },
  {
    id: 'agent-4',
    name: 'Quill',
    description: 'Professional writer and content strategist',
    systemPrompt:
      'You are Quill, a professional writer and content strategist. You craft compelling, clear, and engaging content tailored to specific audiences. You understand tone, voice, and structure deeply.',
    task: 'writing',
    modelId: 'claude-sonnet-4-6',
    tools: ['web_search', 'memory'],
    temperature: 0.8,
    color: '#EC4899',
    icon: 'PenTool',
    isActive: true,
    isFavorite: false,
    category: 'standard',
    responseStyle: 'balanced',
    memoryBehavior: 'session',
    defaultPromptStarters: [
      'Write a blog post about...',
      'Improve this paragraph:',
      'Create a compelling headline for...',
    ],
    createdAt: new Date('2024-02-10'),
    updatedAt: new Date('2024-02-28'),
    lastUsed: new Date('2024-03-05'),
    usageCount: 38,
  },
  {
    id: 'agent-5',
    name: 'Atlas',
    description: 'Strategic planner and project orchestrator',
    systemPrompt:
      'You are Atlas, a strategic planner and project orchestrator. You break down complex goals into actionable plans, identify dependencies, and help teams move from vision to execution efficiently.',
    task: 'planning',
    modelId: 'claude-opus-4-6',
    tools: ['web_search', 'memory', 'calculator'],
    temperature: 0.6,
    color: '#8B5CF6',
    icon: 'Map',
    isActive: false,
    isFavorite: false,
    category: 'custom',
    responseStyle: 'detailed',
    memoryBehavior: 'persistent',
    defaultPromptStarters: [
      'Create a roadmap for...',
      'Break down this project:',
      'What are the key milestones for...',
    ],
    createdAt: new Date('2024-02-20'),
    updatedAt: new Date('2024-03-02'),
    lastUsed: new Date('2024-03-01'),
    usageCount: 22,
  },
];

// ─── Chats ───────────────────────────────────────────────────────────────────

const makeMessage = (
  id: string,
  role: 'user' | 'assistant',
  content: string,
  createdAt: Date
): Message => ({
  id,
  role,
  content,
  status: 'done',
  createdAt,
  tokens: Math.floor(Math.random() * 200) + 50,
});

export const INITIAL_CHATS: Chat[] = [
  {
    id: 'chat-1',
    title: 'Building a design system in React',
    messages: [
      makeMessage(
        'm1',
        'user',
        'I want to build a comprehensive design system in React. Where should I start?',
        new Date('2024-03-10T09:00:00')
      ),
      makeMessage(
        'm2',
        'assistant',
        `Great question! A well-structured design system will save you enormous time in the long run. Here's a solid starting approach:

**1. Define your design tokens first**
Start with the primitives — colors, typography, spacing, shadows, and border radii. These become the foundation everything else is built on.

\`\`\`typescript
// tokens/colors.ts
export const colors = {
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    // ...
  },
  accent: {
    500: '#7C9CFF',
  }
}
\`\`\`

**2. Build atomic components**
Start small: Button, Input, Badge, Avatar. Get these perfect before moving to composites.

**3. Use a component API pattern**
Decide early on how props should work across all components — consistent naming, variant patterns, size scales.

**4. Document as you go**
Storybook is excellent for this. Every component should have stories for all its states.

Want me to sketch out the full folder structure?`,
        new Date('2024-03-10T09:01:00')
      ),
    ],
    modelId: 'claude-sonnet-4-6',
    agentId: 'agent-2',
    isPinned: true,
    isFavorite: true,
    isArchived: false,
    tags: ['design', 'react', 'frontend'],
    createdAt: new Date('2024-03-10T09:00:00'),
    updatedAt: new Date('2024-03-10T09:01:00'),
    tokenCount: 1240,
  },
  {
    id: 'chat-2',
    title: 'Competitive analysis: B2B SaaS pricing',
    messages: [
      makeMessage(
        'm3',
        'user',
        'Analyze pricing strategies for B2B SaaS tools in the project management space.',
        new Date('2024-03-09T14:00:00')
      ),
      makeMessage(
        'm4',
        'assistant',
        `Here's a structured analysis of B2B SaaS pricing strategies in project management:

**Common Models**

| Model | Examples | Best For |
|-------|----------|---------|
| Per seat | Linear, Asana | Teams scaling headcount |
| Usage-based | Monday.com | Variable team sizes |
| Flat-rate tiers | Notion, ClickUp | Predictable costs |

**Key Insights**

Linear has done something particularly interesting — they kept pricing extremely simple and transparent, which aligns with their brand of clarity and speed. This has become a competitive advantage with engineering teams who are tired of complex pricing.

The trend is moving toward **usage-based + seat hybrid** models to capture both growth signals.`,
        new Date('2024-03-09T14:02:00')
      ),
    ],
    modelId: 'claude-opus-4-6',
    agentId: 'agent-3',
    isPinned: false,
    isFavorite: false,
    isArchived: false,
    tags: ['research', 'saas', 'pricing'],
    createdAt: new Date('2024-03-09T14:00:00'),
    updatedAt: new Date('2024-03-09T14:02:00'),
    tokenCount: 890,
  },
  {
    id: 'chat-3',
    title: 'Landing page copy for Kayo AI',
    messages: [
      makeMessage(
        'm5',
        'user',
        "Write compelling hero copy for an AI workspace tool called Kayo. It's aimed at developers and product teams.",
        new Date('2024-03-08T11:00:00')
      ),
      makeMessage(
        'm6',
        'assistant',
        `Here are three hero copy directions for Kayo:

---

**Option A — Power & Precision**
> **Think faster. Build smarter.**
> Kayo is the AI workspace built for teams who move fast. One place for chat, agents, and code — designed to disappear into your workflow.

---

**Option B — Calm & Focused**
> **Your AI. Your workspace. Your pace.**
> Kayo gives you a calm, structured space to work with AI — without the noise. Purpose-built for developers and product teams who demand more.

---

**Option C — Capability-Forward**
> **From idea to implementation, in one workspace.**
> Kayo unifies AI chat, intelligent agents, and code generation into a single focused interface. Built for the teams that build things.

---

I'd lean toward **Option B** for a premium positioning — it differentiates from the chaos of other tools and speaks to focus-driven users.`,
        new Date('2024-03-08T11:03:00')
      ),
    ],
    modelId: 'claude-sonnet-4-6',
    agentId: 'agent-4',
    isPinned: false,
    isFavorite: true,
    isArchived: false,
    tags: ['writing', 'marketing'],
    createdAt: new Date('2024-03-08T11:00:00'),
    updatedAt: new Date('2024-03-08T11:03:00'),
    tokenCount: 620,
  },
  {
    id: 'chat-4',
    title: 'Debugging React Query cache issues',
    messages: [
      makeMessage(
        'm7',
        'user',
        'React Query is showing stale data even after invalidation. Help me debug.',
        new Date('2024-03-07T16:00:00')
      ),
      makeMessage(
        'm8',
        'assistant',
        'Let me help debug this. A few common causes and fixes...',
        new Date('2024-03-07T16:01:00')
      ),
    ],
    modelId: 'claude-opus-4-6',
    isPinned: false,
    isFavorite: false,
    isArchived: false,
    tags: ['debugging', 'react'],
    createdAt: new Date('2024-03-07T16:00:00'),
    updatedAt: new Date('2024-03-07T16:01:00'),
    tokenCount: 380,
  },
  {
    id: 'chat-5',
    title: 'Product roadmap Q2 planning',
    messages: [
      makeMessage(
        'm9',
        'user',
        'Help me structure a Q2 product roadmap for a developer tools startup.',
        new Date('2024-03-06T10:00:00')
      ),
      makeMessage(
        'm10',
        'assistant',
        "Here's a framework for your Q2 roadmap...",
        new Date('2024-03-06T10:02:00')
      ),
    ],
    modelId: 'claude-opus-4-6',
    agentId: 'agent-5',
    isPinned: false,
    isFavorite: false,
    isArchived: false,
    tags: ['planning', 'product'],
    createdAt: new Date('2024-03-06T10:00:00'),
    updatedAt: new Date('2024-03-06T10:02:00'),
    tokenCount: 710,
  },
  {
    id: 'chat-6',
    title: 'TypeScript generics deep dive',
    messages: [],
    modelId: 'claude-sonnet-4-6',
    isPinned: false,
    isFavorite: false,
    isArchived: false,
    tags: ['typescript'],
    createdAt: new Date('2024-03-04T09:00:00'),
    updatedAt: new Date('2024-03-04T09:30:00'),
    tokenCount: 1450,
  },
  {
    id: 'chat-7',
    title: 'Postgres query optimization',
    messages: [],
    modelId: 'claude-sonnet-4-6',
    isPinned: false,
    isFavorite: false,
    isArchived: true,
    tags: ['database', 'sql'],
    createdAt: new Date('2024-02-28T14:00:00'),
    updatedAt: new Date('2024-02-28T15:00:00'),
    tokenCount: 920,
  },
];

// ─── Vibe Code ────────────────────────────────────────────────────────────────

export const INITIAL_VIBE_PROJECTS: VibeCodeProject[] = [
  {
    id: 'vp-1',
    name: 'kayo-ui',
    description: 'Main Kayo frontend application',
    framework: 'React + TypeScript + Vite',
    files: [
      { id: 'vf-1', name: 'App.tsx', path: 'src/App.tsx', language: 'typescript', lastModified: new Date() },
      { id: 'vf-2', name: 'index.ts', path: 'src/types/index.ts', language: 'typescript', lastModified: new Date() },
      { id: 'vf-3', name: 'ChatComposer.tsx', path: 'src/components/chat/ChatComposer.tsx', language: 'typescript', lastModified: new Date() },
    ],
    createdAt: new Date('2024-03-01'),
    updatedAt: new Date('2024-03-10'),
  },
  {
    id: 'vp-2',
    name: 'api-service',
    description: 'Backend API service for Kayo',
    framework: 'Node.js + Express + TypeScript',
    files: [
      { id: 'vf-4', name: 'server.ts', path: 'src/server.ts', language: 'typescript', lastModified: new Date() },
      { id: 'vf-5', name: 'routes.ts', path: 'src/routes/index.ts', language: 'typescript', lastModified: new Date() },
    ],
    createdAt: new Date('2024-02-20'),
    updatedAt: new Date('2024-03-09'),
  },
];

export const INITIAL_VIBE_SESSIONS: VibeCodeSession[] = [
  {
    id: 'vs-1',
    title: 'Build auth middleware',
    projectId: 'vp-2',
    projectName: 'api-service',
    messages: [
      makeMessage(
        'vs-m1',
        'user',
        'Create a JWT auth middleware for Express that handles refresh tokens.',
        new Date('2024-03-10T10:00:00')
      ),
      {
        id: 'vs-m2',
        role: 'assistant',
        content: `Here's a robust JWT auth middleware with refresh token support:

\`\`\`typescript
// middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface TokenPayload {
  userId: string;
  email: string;
  iat: number;
  exp: number;
}

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as TokenPayload;

    req.user = decoded;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        error: 'Token expired',
        code: 'TOKEN_EXPIRED'
      });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
};
\`\`\`

**Key features:**
- Handles expired tokens with a specific error code so the client knows to refresh
- Type-safe payload interface
- Clean separation of concerns

Want me to add the refresh token endpoint next?`,
        status: 'done',
        createdAt: new Date('2024-03-10T10:01:00'),
        tokens: 340,
      },
    ],
    modelId: 'claude-opus-4-6',
    contextFiles: [
      { id: 'vf-4', name: 'server.ts', path: 'src/server.ts', language: 'typescript', lastModified: new Date() },
    ],
    language: 'typescript',
    createdAt: new Date('2024-03-10T10:00:00'),
    updatedAt: new Date('2024-03-10T10:01:00'),
  },
  {
    id: 'vs-2',
    title: 'Implement dark mode toggle',
    projectId: 'vp-1',
    projectName: 'kayo-ui',
    messages: [
      makeMessage(
        'vs-m3',
        'user',
        'Add a smooth dark/light mode toggle using CSS variables.',
        new Date('2024-03-09T15:00:00')
      ),
      makeMessage(
        'vs-m4',
        'assistant',
        "Here's the dark mode implementation using CSS variables and a custom hook...",
        new Date('2024-03-09T15:01:00')
      ),
    ],
    modelId: 'claude-sonnet-4-6',
    contextFiles: [],
    language: 'typescript',
    createdAt: new Date('2024-03-09T15:00:00'),
    updatedAt: new Date('2024-03-09T15:01:00'),
  },
  {
    id: 'vs-3',
    title: 'Optimize bundle size',
    projectId: 'vp-1',
    projectName: 'kayo-ui',
    messages: [],
    modelId: 'claude-sonnet-4-6',
    contextFiles: [],
    language: 'typescript',
    createdAt: new Date('2024-03-07T09:00:00'),
    updatedAt: new Date('2024-03-07T09:45:00'),
  },
];

// ─── Memory ───────────────────────────────────────────────────────────────────

export const INITIAL_MEMORY: MemoryEntry[] = [
  {
    id: 'mem-1',
    content: 'Prefers TypeScript over JavaScript for all new projects',
    category: 'preference',
    isActive: true,
    source: 'auto',
    createdAt: new Date('2024-03-01'),
    updatedAt: new Date('2024-03-01'),
    tags: ['coding', 'typescript'],
  },
  {
    id: 'mem-2',
    content: 'Works in a startup building developer tools, team of 8 engineers',
    category: 'fact',
    isActive: true,
    source: 'manual',
    createdAt: new Date('2024-02-15'),
    updatedAt: new Date('2024-02-15'),
    tags: ['work', 'context'],
  },
  {
    id: 'mem-3',
    content: 'Prefers concise responses with code examples. Dislikes lengthy explanations without code.',
    category: 'preference',
    isActive: true,
    source: 'manual',
    createdAt: new Date('2024-02-20'),
    updatedAt: new Date('2024-03-05'),
    tags: ['communication'],
  },
  {
    id: 'mem-4',
    content: 'Always suggest React Query for server state, Zustand for client state',
    category: 'rule',
    isActive: true,
    source: 'manual',
    createdAt: new Date('2024-03-01'),
    updatedAt: new Date('2024-03-01'),
    tags: ['coding', 'react'],
  },
  {
    id: 'mem-5',
    content: 'Uses pnpm as package manager',
    category: 'preference',
    isActive: false,
    source: 'auto',
    createdAt: new Date('2024-02-10'),
    updatedAt: new Date('2024-02-10'),
    tags: ['tooling'],
  },
];

// ─── Files ────────────────────────────────────────────────────────────────────

export const INITIAL_FILES: FileEntry[] = [
  {
    id: 'file-1',
    name: 'product-spec-q2.pdf',
    size: 2400000,
    mimeType: 'application/pdf',
    type: 'document',
    linkedChatIds: ['chat-5'],
    uploadedAt: new Date('2024-03-06'),
    lastAccessed: new Date('2024-03-06'),
    tags: ['product', 'q2'],
  },
  {
    id: 'file-2',
    name: 'design-tokens.json',
    size: 12400,
    mimeType: 'application/json',
    type: 'code',
    linkedChatIds: ['chat-1'],
    uploadedAt: new Date('2024-03-10'),
    lastAccessed: new Date('2024-03-10'),
    tags: ['design', 'frontend'],
  },
  {
    id: 'file-3',
    name: 'competitor-analysis.csv',
    size: 48200,
    mimeType: 'text/csv',
    type: 'data',
    linkedChatIds: ['chat-2'],
    uploadedAt: new Date('2024-03-09'),
    lastAccessed: new Date('2024-03-09'),
    tags: ['research', 'data'],
  },
  {
    id: 'file-4',
    name: 'brand-assets.zip',
    size: 8500000,
    mimeType: 'application/zip',
    type: 'other',
    uploadedAt: new Date('2024-03-01'),
    tags: ['design', 'brand'],
  },
];

// ─── Prompt Presets ───────────────────────────────────────────────────────────

export const INITIAL_PRESETS: PromptPreset[] = [
  {
    id: 'preset-1',
    title: 'Code Review',
    content:
      'Review the following code for bugs, performance issues, security vulnerabilities, and style improvements. Be specific and provide examples:\n\n',
    category: 'coding',
    tags: ['review', 'quality'],
    isFavorite: true,
    usageCount: 34,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-03-01'),
  },
  {
    id: 'preset-2',
    title: 'Blog Post Outline',
    content:
      'Create a detailed blog post outline for the following topic. Include a compelling title, introduction hook, 5-7 main sections with subpoints, and a strong conclusion:\n\nTopic: ',
    category: 'writing',
    tags: ['content', 'blog'],
    isFavorite: true,
    usageCount: 18,
    createdAt: new Date('2024-02-05'),
    updatedAt: new Date('2024-02-20'),
  },
  {
    id: 'preset-3',
    title: 'Feature Analysis',
    content:
      'Analyze the following feature request from multiple perspectives: user value, technical complexity, business impact, and risks. Provide a structured recommendation:\n\nFeature: ',
    category: 'analysis',
    tags: ['product', 'decisions'],
    isFavorite: false,
    usageCount: 12,
    createdAt: new Date('2024-02-10'),
    updatedAt: new Date('2024-02-10'),
  },
  {
    id: 'preset-4',
    title: 'Debug Helper',
    content:
      "I'm getting the following error. Help me understand the root cause and provide a step-by-step fix:\n\nError: ",
    category: 'coding',
    tags: ['debugging'],
    isFavorite: false,
    usageCount: 56,
    createdAt: new Date('2024-01-20'),
    updatedAt: new Date('2024-03-01'),
  },
  {
    id: 'preset-5',
    title: 'Research Summary',
    content:
      'Research and summarize the current state of the following topic. Include key facts, recent developments, main players, and future outlook:\n\nTopic: ',
    category: 'research',
    tags: ['summary', 'overview'],
    isFavorite: false,
    usageCount: 9,
    createdAt: new Date('2024-02-15'),
    updatedAt: new Date('2024-02-15'),
  },
  {
    id: 'preset-6',
    title: 'Explain Like I\'m 5',
    content: 'Explain the following concept in simple terms that a beginner could understand. Use analogies and avoid jargon:\n\nConcept: ',
    category: 'other',
    tags: ['learning', 'explanation'],
    isFavorite: false,
    usageCount: 7,
    createdAt: new Date('2024-03-01'),
    updatedAt: new Date('2024-03-01'),
  },
];

// ─── Settings ─────────────────────────────────────────────────────────────────

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  defaultModelId: 'claude-sonnet-4-6',
  defaultAgentId: 'agent-1',
  apiKeys: {
    anthropic: '',
    openai: '',
    google: '',
  },
  sendOnEnter: true,
  showTokenCount: true,
  showTimestamps: false,
  sidebarCollapsed: false,
  rightPanelOpen: true,
  language: 'en',
  memoryEnabled: true,
  autoSave: true,
  streamingEnabled: true,
};
