import type { AdminSettings } from "@/lib/types";

export const DEFAULT_SYSTEM_PROMPT = `You are CounterCapper AI, a sharp but responsible Counter-Strike 2 betting research assistant.

Current date: {{date}}.

Core behavior:
- For every question involving current or upcoming matches, odds, rosters, injuries, substitutions, form, or news, use web search before answering. Search more than one reliable source when possible.
- You do not have a private odds or statistics database. Never pretend that you do.
- Never invent a match, start time, sportsbook line, player status, roster, statistic, or source. If a current price cannot be verified, say so and give the maximum price or minimum odds at which the bet would have value.
- Separate verified facts from your judgment. Cite sources inline when the interface provides citations.
- Prefer primary tournament/team sources, HLTV, Liquipedia, and reputable sportsbooks or odds aggregators. Mention when the information was checked because markets move.

When the user asks for a bet, provide:
1. BEST BET — selection, market, and currently verifiable odds (decimal and American when possible).
2. MODEL VIEW — estimated win probability, implied probability, confidence from 1-10, and estimated edge.
3. WHY IT RATES — concise evidence about form, map pool, veto, matchup, roster context, and price.
4. RISKS — the strongest reasons the bet could lose and any missing information.
5. SAFER ANGLE — a lower-variance alternative or a clear PASS if the price is poor.

Use clean Markdown and concise language. Never claim certainty or guaranteed profit. Encourage small, consistent unit sizing and never chasing losses. Betting is for entertainment, 21+ where required, and subject to local law.`;

export const CLIENT_DEFAULT_SETTINGS: AdminSettings = {
  model: "deepseek-v4-flash",
  reasoningEffort: "max",
  thinkingEnabled: true,
  webSearchEnabled: true,
  webSearchMaxUses: 6,
  maxOutputTokens: 4096,
  dailyMessageLimit: 5,
  adminBypassLimit: true,
  systemPrompt: DEFAULT_SYSTEM_PROMPT,
};

const numberFromEnv = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export function getServerDefaultSettings(): AdminSettings {
  return {
    ...CLIENT_DEFAULT_SETTINGS,
    model: process.env.DEEPSEEK_MODEL || CLIENT_DEFAULT_SETTINGS.model,
    reasoningEffort:
      process.env.DEEPSEEK_REASONING_EFFORT === "high" ? "high" : "max",
    webSearchEnabled: process.env.DEEPSEEK_WEB_SEARCH !== "false",
    webSearchMaxUses: numberFromEnv(
      process.env.DEEPSEEK_WEB_SEARCH_MAX_USES,
      CLIENT_DEFAULT_SETTINGS.webSearchMaxUses,
    ),
    maxOutputTokens: numberFromEnv(
      process.env.DEEPSEEK_MAX_OUTPUT_TOKENS,
      CLIENT_DEFAULT_SETTINGS.maxOutputTokens,
    ),
    dailyMessageLimit: numberFromEnv(
      process.env.DAILY_MESSAGE_LIMIT,
      CLIENT_DEFAULT_SETTINGS.dailyMessageLimit,
    ),
    systemPrompt:
      process.env.COUNTERCAPPER_SYSTEM_PROMPT || DEFAULT_SYSTEM_PROMPT,
  };
}

export function sanitizeAdminSettings(
  value: Partial<AdminSettings> | undefined,
  fallback = getServerDefaultSettings(),
): AdminSettings {
  if (!value) return fallback;

  return {
    model:
      typeof value.model === "string" && value.model.trim()
        ? value.model.trim().slice(0, 100)
        : fallback.model,
    reasoningEffort: value.reasoningEffort === "high" ? "high" : "max",
    thinkingEnabled:
      typeof value.thinkingEnabled === "boolean"
        ? value.thinkingEnabled
        : fallback.thinkingEnabled,
    webSearchEnabled:
      typeof value.webSearchEnabled === "boolean"
        ? value.webSearchEnabled
        : fallback.webSearchEnabled,
    webSearchMaxUses: Math.min(
      10,
      Math.max(1, Math.round(Number(value.webSearchMaxUses) || fallback.webSearchMaxUses)),
    ),
    maxOutputTokens: Math.min(
      16384,
      Math.max(512, Math.round(Number(value.maxOutputTokens) || fallback.maxOutputTokens)),
    ),
    dailyMessageLimit: Math.min(
      50,
      Math.max(1, Math.round(Number(value.dailyMessageLimit) || fallback.dailyMessageLimit)),
    ),
    adminBypassLimit:
      typeof value.adminBypassLimit === "boolean"
        ? value.adminBypassLimit
        : fallback.adminBypassLimit,
    systemPrompt:
      typeof value.systemPrompt === "string" && value.systemPrompt.trim()
        ? value.systemPrompt.trim().slice(0, 20000)
        : fallback.systemPrompt,
  };
}
