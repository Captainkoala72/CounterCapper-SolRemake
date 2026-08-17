import { NextRequest, NextResponse } from "next/server";
import { requestIsAdmin } from "@/lib/admin-auth";
import { askDeepSeek } from "@/lib/deepseek";
import { sanitizeAdminSettings } from "@/lib/defaults";
import { commitQuota, inspectQuota } from "@/lib/quota";
import { getRuntimeSettings } from "@/lib/runtime-settings";
import type { AdminSettings, ChatRole } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 180;

type RequestBody = {
  messages?: Array<{ role?: ChatRole; content?: string }>;
  adminSettings?: Partial<AdminSettings>;
};

export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => ({}))) as RequestBody;
  const messages = (body.messages || [])
    .filter(
      (message): message is { role: ChatRole; content: string } =>
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string" &&
        Boolean(message.content.trim()),
    )
    .map((message) => ({ role: message.role, content: message.content.trim() }));

  if (!messages.length || messages[messages.length - 1]?.role !== "user") {
    return NextResponse.json({ error: "A user message is required." }, { status: 400 });
  }

  if (messages.some((message) => message.content.length > 12000)) {
    return NextResponse.json({ error: "A message is too long." }, { status: 400 });
  }

  const isAdmin = requestIsAdmin(request);
  const serverDefaults = getRuntimeSettings();
  const settings = isAdmin
    ? sanitizeAdminSettings(body.adminSettings, serverDefaults)
    : serverDefaults;
  const bypassLimit = isAdmin && settings.adminBypassLimit;
  const quota = inspectQuota(request, settings.dailyMessageLimit);

  if (!bypassLimit && !quota.allowed) {
    return NextResponse.json(
      {
        error: "You have used today’s five free messages. Your allowance resets at midnight UTC.",
        remaining: 0,
        limit: quota.limit,
        resetAt: quota.resetAt,
      },
      { status: 429 },
    );
  }

  try {
    const result = await askDeepSeek(messages, settings);
    const response = NextResponse.json({
      ...result,
      remaining: bypassLimit ? settings.dailyMessageLimit : Math.max(0, quota.remaining - 1),
      limit: settings.dailyMessageLimit,
      resetAt: quota.resetAt,
      adminBypass: bypassLimit,
    });

    if (!bypassLimit) commitQuota(response, quota);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "The AI request failed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
