import type { AdminSettings, ChatRole, Source } from "@/lib/types";

type InputMessage = {
  role: ChatRole;
  content: string;
};

type DeepSeekBlock = {
  type?: string;
  text?: string;
  title?: string;
  url?: string;
  citations?: Array<{ title?: string; url?: string }>;
  content?: Array<{ title?: string; url?: string; type?: string }>;
};

function uniqueSources(sources: Source[]) {
  const seen = new Set<string>();
  return sources.filter((source) => {
    if (!source.url || seen.has(source.url)) return false;
    seen.add(source.url);
    return true;
  });
}

function parseResponse(data: { content?: DeepSeekBlock[] }) {
  const blocks = Array.isArray(data.content) ? data.content : [];
  const content = blocks
    .filter((block) => block.type === "text" && typeof block.text === "string")
    .map((block) => block.text)
    .join("\n\n")
    .trim();

  const sources: Source[] = [];
  for (const block of blocks) {
    for (const citation of block.citations || []) {
      if (citation.url) {
        sources.push({ title: citation.title || new URL(citation.url).hostname, url: citation.url });
      }
    }
    if (block.type === "web_search_tool_result") {
      for (const item of block.content || []) {
        if (item.url) {
          sources.push({ title: item.title || new URL(item.url).hostname, url: item.url });
        }
      }
    }
  }

  if (!content) throw new Error("DeepSeek returned no final answer.");
  return { content, sources: uniqueSources(sources) };
}

export async function askDeepSeek(
  messages: InputMessage[],
  settings: AdminSettings,
) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY is not configured on the server.");
  }

  const endpoint =
    process.env.DEEPSEEK_BASE_URL ||
    "https://api.deepseek.com/anthropic/v1/messages";

  const system = settings.systemPrompt.replace(
    /{{date}}/g,
    new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeZone: "UTC" }).format(
      new Date(),
    ),
  );

  const body: Record<string, unknown> = {
    model: settings.model,
    max_tokens: settings.maxOutputTokens,
    system,
    messages: messages.slice(-20).map((message) => ({
      role: message.role,
      content: message.content.slice(0, 12000),
    })),
  };

  if (settings.thinkingEnabled) {
    body.thinking = { type: "enabled" };
    body.output_config = { effort: settings.reasoningEffort };
  } else {
    body.thinking = { type: "disabled" };
  }

  if (settings.webSearchEnabled) {
    body.tools = [
      {
        type: "web_search_20250305",
        name: "web_search",
        max_uses: settings.webSearchMaxUses,
      },
    ];
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(180_000),
  });

  const data = (await response.json().catch(() => ({}))) as {
    content?: DeepSeekBlock[];
    error?: { message?: string };
  };

  if (!response.ok) {
    throw new Error(data.error?.message || `DeepSeek request failed (${response.status}).`);
  }

  return parseResponse(data);
}
