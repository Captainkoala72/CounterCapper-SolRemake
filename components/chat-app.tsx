"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { readAdminSettings } from "@/components/admin-panel";
import {
  Brain,
  Clock,
  Globe,
  Menu,
  MessageSquare,
  Plus,
  Send,
  Sliders,
  Sparkles,
  Trash,
  X,
} from "@/components/icons";
import { Logo } from "@/components/logo";
import { MarkdownMessage } from "@/components/markdown-message";
import { StructuredPrompt } from "@/components/structured-prompt";
import type { ChatApiResponse, ChatMessage, Conversation } from "@/lib/types";

const STORAGE_KEY = "countercapper.conversations.v1";
const ACTIVE_KEY = "countercapper.active-conversation.v1";
const CLIENT_QUOTA_KEY = "countercapper.client-quota.v1";

const QUICK_PROMPTS = [
  "Find the best value bet in today’s CS2 matches.",
  "What upcoming matchup looks closest—and what is the play?",
  "Find a plus-money underdog worth considering today.",
  "Research the safest CS2 moneyline currently available.",
];

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function timestamp() {
  return Date.now();
}

function emptyConversation(): Conversation {
  const now = Date.now();
  return { id: newId(), title: "New research", createdAt: now, updatedAt: now, messages: [] };
}

function loadConversations() {
  try {
    const data = window.localStorage.getItem(STORAGE_KEY);
    const parsed = data ? (JSON.parse(data) as Conversation[]) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 30) : [];
  } catch {
    return [];
  }
}

function loadClientQuota() {
  const day = new Date().toISOString().slice(0, 10);
  try {
    const stored = JSON.parse(window.localStorage.getItem(CLIENT_QUOTA_KEY) || "null") as {
      day?: string;
      remaining?: number;
      limit?: number;
    } | null;
    if (stored?.day === day) return stored;
  } catch {
    // Ignore malformed local quota state. The server remains authoritative.
  }
  return { day, remaining: 5, limit: 5 };
}

export function ChatApp() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState("");
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"chat" | "builder">("chat");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState(5);
  const [limit, setLimit] = useState(5);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEnd = useRef<HTMLDivElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const active = useMemo(
    () => conversations.find((conversation) => conversation.id === activeId),
    [conversations, activeId],
  );

  useEffect(() => {
    const saved = loadConversations();
    const initial = saved.length ? saved : [emptyConversation()];
    const remembered = window.localStorage.getItem(ACTIVE_KEY);
    const selected = initial.some((item) => item.id === remembered) ? remembered! : initial[0].id;
    const quota = loadClientQuota();
    // Local history is intentionally restored after hydration because it only exists in the browser.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConversations(initial);
    setActiveId(selected);
    setRemaining(quota.remaining ?? 5);
    setLimit(quota.limit ?? 5);

    const params = new URLSearchParams(window.location.search);
    const prompt = params.get("prompt");
    if (prompt) setInput(prompt.slice(0, 1000));
  }, []);

  useEffect(() => {
    if (!conversations.length) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations.slice(0, 30)));
  }, [conversations]);

  useEffect(() => {
    if (activeId) window.localStorage.setItem(ACTIVE_KEY, activeId);
  }, [activeId]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [active?.messages.length, loading]);

  function updateActive(updater: (conversation: Conversation) => Conversation) {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === activeId ? updater(conversation) : conversation,
      ),
    );
  }

  function createConversation() {
    const conversation = emptyConversation();
    setConversations((current) => [conversation, ...current]);
    setActiveId(conversation.id);
    setInput("");
    setError("");
    setSidebarOpen(false);
  }

  function deleteConversation(id: string) {
    setConversations((current) => {
      const next = current.filter((conversation) => conversation.id !== id);
      if (!next.length) {
        const replacement = emptyConversation();
        setActiveId(replacement.id);
        return [replacement];
      }
      if (id === activeId) setActiveId(next[0].id);
      return next;
    });
  }

  async function sendMessage(raw: string) {
    const content = raw.trim();
    if (!content || loading || !active) return;
    setLoading(true);
    setError("");
    setInput("");
    setMode("chat");

    const userMessage: ChatMessage = {
      id: newId(),
      role: "user",
      content,
      createdAt: timestamp(),
    };
    const outgoing = [...active.messages, userMessage];
    updateActive((conversation) => ({
      ...conversation,
      title: conversation.messages.length ? conversation.title : content.slice(0, 44),
      updatedAt: timestamp(),
      messages: outgoing,
    }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: outgoing.map(({ role, content: messageContent }) => ({
            role,
            content: messageContent,
          })),
          adminSettings: readAdminSettings(),
        }),
      });
      const data = (await response.json()) as ChatApiResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "CounterCapper could not answer.");

      const assistantMessage: ChatMessage = {
        id: newId(),
        role: "assistant",
        content: data.content,
        sources: data.sources,
        createdAt: timestamp(),
      };
      updateActive((conversation) => ({
        ...conversation,
        updatedAt: timestamp(),
        messages: [...conversation.messages, assistantMessage],
      }));
      setRemaining(data.remaining);
      setLimit(data.limit);
      window.localStorage.setItem(
        CLIENT_QUOTA_KEY,
        JSON.stringify({
          day: new Date().toISOString().slice(0, 10),
          remaining: data.remaining,
          limit: data.limit,
        }),
      );
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "CounterCapper could not answer.");
    } finally {
      setLoading(false);
      window.setTimeout(() => textarea.current?.focus(), 50);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <main className="chat-shell">
      {sidebarOpen && <button className="sidebar-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close history" />}
      <aside className={`chat-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo"><Logo /></div>
        <button className="new-chat-button" onClick={createConversation}>
          <Plus size={18} /> New research
        </button>
        <div className="history-label"><Clock size={14} /> Local history</div>
        <div className="conversation-list">
          {conversations.map((conversation) => (
            <div className={`conversation-item ${conversation.id === activeId ? "active" : ""}`} key={conversation.id}>
              <button
                className="conversation-select"
                onClick={() => {
                  setActiveId(conversation.id);
                  setSidebarOpen(false);
                }}
              >
                <MessageSquare size={16} />
                <span><strong>{conversation.title}</strong><small>{conversation.messages.length} messages</small></span>
              </button>
              <button className="conversation-delete" onClick={() => deleteConversation(conversation.id)} aria-label={`Delete ${conversation.title}`}>
                <Trash size={15} />
              </button>
            </div>
          ))}
        </div>
        <div className="sidebar-foot">
          <ShieldNotice />
        </div>
      </aside>

      <section className="chat-main">
        <header className="chat-header">
          <button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open history"><Menu /></button>
          <div className="chat-agent-title">
            <span className="agent-icon"><Sparkles size={19} /></span>
            <div><strong>CounterCapper AI</strong><span><i /> Live web research</span></div>
          </div>
          <div className="quota-pill"><span>{remaining}</span> of {limit} picks left today</div>
        </header>

        <div className={`message-scroll ${!active?.messages.length ? "empty" : ""}`}>
          {!active?.messages.length ? (
            <div className="chat-empty-state">
              <div className="empty-orb"><Sparkles size={27} /></div>
              <span className="eyebrow">One model. Full toolkit. Free.</span>
              <h1>What&apos;s the play?</h1>
              <p>
                Ask about today&apos;s matches or build a specific matchup request. CounterCapper
                searches the live web before making a call.
              </p>
              <div className="quick-prompt-grid">
                {QUICK_PROMPTS.map((prompt) => (
                  <button key={prompt} onClick={() => void sendMessage(prompt)} disabled={loading}>
                    <span>{prompt}</span><Send size={15} />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {active.messages.map((message) => (
                <article className={`message ${message.role}`} key={message.id}>
                  <div className="message-avatar">
                    {message.role === "assistant" ? <Sparkles size={17} /> : "YOU"}
                  </div>
                  <div className="message-body">
                    <span>{message.role === "assistant" ? "CounterCapper" : "You"}</span>
                    {message.role === "assistant" ? (
                      <MarkdownMessage content={message.content} sources={message.sources} />
                    ) : (
                      <p>{message.content}</p>
                    )}
                  </div>
                </article>
              ))}
              {loading && (
                <article className="message assistant">
                  <div className="message-avatar"><Sparkles size={17} /></div>
                  <div className="message-body">
                    <span>CounterCapper</span>
                    <div className="research-loader"><i /><p>Searching current matches, lines, and team context…</p></div>
                  </div>
                </article>
              )}
              {error && (
                <div className="chat-error"><X size={17} /><span>{error}</span><button onClick={() => setError("")}>Dismiss</button></div>
              )}
              <div ref={messagesEnd} />
            </div>
          )}
        </div>

        <div className="composer-wrap">
          {mode === "builder" && <StructuredPrompt onSubmit={(prompt) => void sendMessage(prompt)} disabled={loading} />}
          <div className="composer-tabs">
            <button className={mode === "chat" ? "active" : ""} onClick={() => setMode("chat")}><MessageSquare size={15} /> Ask anything</button>
            <button className={mode === "builder" ? "active" : ""} onClick={() => setMode("builder")}><Sliders size={15} /> Bet builder</button>
            <div className="model-badges"><span><Brain size={13} /> DeepThink max</span><span><Globe size={13} /> Expanded search</span></div>
          </div>
          {mode === "chat" && (
            <form className="chat-composer" onSubmit={submit}>
              <textarea
                ref={textarea}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    if (input.trim()) void sendMessage(input);
                  }
                }}
                placeholder="Ask for a matchup, market, or the best value today…"
                rows={1}
                disabled={loading}
              />
              <button type="submit" disabled={loading || !input.trim()} aria-label="Send message"><Send size={19} /></button>
            </form>
          )}
          <p className="composer-disclaimer">AI-generated research can be wrong. Verify lines before betting. 21+ · Entertainment only.</p>
        </div>
      </section>
    </main>
  );
}

function ShieldNotice() {
  return (
    <div className="shield-notice">
      <Sparkles size={15} />
      <span><strong>Anonymous by design</strong>Your history stays in this browser.</span>
    </div>
  );
}
