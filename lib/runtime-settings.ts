import {
  getServerDefaultSettings,
  sanitizeAdminSettings,
} from "@/lib/defaults";
import type { AdminSettings } from "@/lib/types";

declare global {
  var counterCapperRuntimeSettings: AdminSettings | undefined;
}

export function getRuntimeSettings() {
  return globalThis.counterCapperRuntimeSettings || getServerDefaultSettings();
}

export function updateRuntimeSettings(value: Partial<AdminSettings>) {
  const settings = sanitizeAdminSettings(value, getServerDefaultSettings());
  globalThis.counterCapperRuntimeSettings = settings;
  return settings;
}
