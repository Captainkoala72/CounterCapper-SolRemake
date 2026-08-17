import { NextRequest, NextResponse } from "next/server";
import { requestIsAdmin } from "@/lib/admin-auth";
import { getServerDefaultSettings } from "@/lib/defaults";
import { getRuntimeSettings, updateRuntimeSettings } from "@/lib/runtime-settings";
import type { AdminSettings } from "@/lib/types";

export async function GET(request: NextRequest) {
  if (!requestIsAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  return NextResponse.json({
    settings: getRuntimeSettings(),
    environmentDefaults: getServerDefaultSettings(),
  });
}

export async function PUT(request: NextRequest) {
  if (!requestIsAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const value = (await request.json().catch(() => ({}))) as Partial<AdminSettings>;
  return NextResponse.json({ settings: updateRuntimeSettings(value) });
}
