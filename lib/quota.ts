import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

const QUOTA_COOKIE = "countercapper_quota";

type QuotaPayload = {
  day: string;
  count: number;
};

type QuotaRecord = QuotaPayload & { touchedAt: number };

declare global {
  var counterCapperQuota: Map<string, QuotaRecord> | undefined;
}

const memoryQuota =
  globalThis.counterCapperQuota ||
  (globalThis.counterCapperQuota = new Map<string, QuotaRecord>());

function signingSecret() {
  return (
    process.env.QUOTA_SECRET ||
    process.env.ADMIN_PASSWORD ||
    process.env.DEEPSEEK_API_KEY ||
    "countercapper-local-development-only"
  );
}

function sign(payload: string) {
  return createHmac("sha256", signingSecret()).update(payload).digest("base64url");
}

function utcDay() {
  return new Date().toISOString().slice(0, 10);
}

function nextReset() {
  const date = new Date();
  date.setUTCHours(24, 0, 0, 0);
  return date.toISOString();
}

function fingerprint(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const raw = forwarded || request.headers.get("x-real-ip") || "local";
  return createHash("sha256").update(raw).digest("hex").slice(0, 24);
}

function decodeCookie(value: string | undefined): QuotaPayload | null {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as QuotaPayload;
    if (data.day !== utcDay() || !Number.isFinite(data.count)) return null;
    return { day: data.day, count: Math.max(0, Math.floor(data.count)) };
  } catch {
    return null;
  }
}

function encodeCookie(payload: QuotaPayload) {
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function inspectQuota(request: NextRequest, limit: number) {
  const day = utcDay();
  const key = fingerprint(request);
  const fromCookie = decodeCookie(request.cookies.get(QUOTA_COOKIE)?.value);
  const fromMemory = memoryQuota.get(key);
  const memoryCount = fromMemory?.day === day ? fromMemory.count : 0;
  const count = Math.max(fromCookie?.count || 0, memoryCount);

  return {
    key,
    day,
    count,
    limit,
    remaining: Math.max(0, limit - count),
    allowed: count < limit,
    resetAt: nextReset(),
  };
}

export function commitQuota(
  response: NextResponse,
  quota: ReturnType<typeof inspectQuota>,
) {
  const nextCount = quota.count + 1;
  memoryQuota.set(quota.key, {
    day: quota.day,
    count: nextCount,
    touchedAt: Date.now(),
  });

  response.cookies.set(
    QUOTA_COOKIE,
    encodeCookie({ day: quota.day, count: nextCount }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 36,
    },
  );

  if (memoryQuota.size > 5000) {
    const cutoff = Date.now() - 1000 * 60 * 60 * 48;
    for (const [key, value] of memoryQuota) {
      if (value.touchedAt < cutoff) memoryQuota.delete(key);
    }
  }

  return {
    remaining: Math.max(0, quota.limit - nextCount),
    limit: quota.limit,
    resetAt: quota.resetAt,
  };
}
