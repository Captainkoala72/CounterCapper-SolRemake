export type ReasoningEffort = "high" | "max";

export type ChatRole = "user" | "assistant";

export type Source = {
  title: string;
  url: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: number;
  sources?: Source[];
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
};

export type AdminSettings = {
  model: string;
  reasoningEffort: ReasoningEffort;
  thinkingEnabled: boolean;
  webSearchEnabled: boolean;
  webSearchMaxUses: number;
  maxOutputTokens: number;
  dailyMessageLimit: number;
  adminBypassLimit: boolean;
  systemPrompt: string;
};

export type ChatApiResponse = {
  content: string;
  sources: Source[];
  remaining: number;
  limit: number;
  resetAt: string;
};
