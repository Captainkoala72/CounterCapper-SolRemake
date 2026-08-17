import { NextRequest, NextResponse } from "next/server";
import { requestIsAdmin } from "@/lib/admin-auth";
import { getRuntimeSettings } from "@/lib/runtime-settings";

export async function GET(request: NextRequest) {
  const authenticated = requestIsAdmin(request);
  return NextResponse.json({
    authenticated,
    defaults: authenticated ? getRuntimeSettings() : undefined,
  });
}
