"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { CLIENT_DEFAULT_SETTINGS } from "@/lib/defaults";
import type { AdminSettings } from "@/lib/types";
import { Brain, Globe, LogOut, Shield, Sliders, X } from "@/components/icons";

export const ADMIN_SETTINGS_KEY = "countercapper.admin-settings.v1";

export function readAdminSettings(): AdminSettings | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const saved = window.localStorage.getItem(ADMIN_SETTINGS_KEY);
    return saved ? (JSON.parse(saved) as AdminSettings) : undefined;
  } catch {
    return undefined;
  }
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={`toggle ${checked ? "on" : ""}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

export function AdminPanel() {
  const [open, setOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [serverDefaults, setServerDefaults] = useState<AdminSettings>(
    CLIENT_DEFAULT_SETTINGS,
  );
  const [settings, setSettings] = useState<AdminSettings>(CLIENT_DEFAULT_SETTINGS);

  const checkSession = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/session", { cache: "no-store" });
      const data = (await response.json()) as {
        authenticated: boolean;
        defaults?: AdminSettings;
      };
      setAuthenticated(data.authenticated);
      if (data.defaults) {
        setServerDefaults(data.defaults);
        setSettings(readAdminSettings() || data.defaults);
      }
    } catch {
      setAuthenticated(false);
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "a") {
        event.preventDefault();
        setOpen(true);
        void checkSession();
      }
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [checkSession]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  async function login(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to sign in.");
      setPassword("");
      await checkSession();
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to sign in.");
    } finally {
      setSaving(false);
    }
  }

  async function saveSettings() {
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await response.json()) as { settings?: AdminSettings; error?: string };
      if (!response.ok || !data.settings) {
        throw new Error(data.error || "Unable to save settings.");
      }
      setSettings(data.settings);
      setServerDefaults(data.settings);
      window.localStorage.setItem(ADMIN_SETTINGS_KEY, JSON.stringify(data.settings));
      window.dispatchEvent(new CustomEvent("countercapper:settings-updated"));
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save settings.");
    } finally {
      window.setTimeout(() => setSaving(false), 500);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="admin-backdrop" role="presentation" onMouseDown={() => setOpen(false)}>
      <section
        className="admin-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="admin-header">
          <div>
            <span className="eyebrow"><Shield size={15} /> Private controls</span>
            <h2 id="admin-title">CounterCapper admin</h2>
          </div>
          <button className="icon-button" onClick={() => setOpen(false)} aria-label="Close admin panel">
            <X />
          </button>
        </div>

        {!authenticated ? (
          <form className="admin-login" onSubmit={login}>
            <div className="admin-lock"><Shield size={30} /></div>
            <h3>Enter the admin password</h3>
            <p>The password is read from the server&apos;s ADMIN_PASSWORD secret.</p>
            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••••••"
                autoFocus
              />
            </label>
            {error && <p className="form-error">{error}</p>}
            <button className="button button-primary" disabled={saving || !password}>
              {saving ? "Checking…" : "Unlock controls"}
            </button>
          </form>
        ) : (
          <div className="admin-content">
            <div className="admin-notice">
              <Sliders size={18} />
              <p>
                Saved changes apply to new public chats on the active server and are mirrored in
                this browser for recovery after a restart.
              </p>
            </div>

            <div className="settings-section">
              <div className="settings-heading">
                <Brain />
                <div><h3>Model & reasoning</h3><p>Control how the model thinks and responds.</p></div>
              </div>
              <div className="settings-grid">
                <label className="field-wide">
                  Model identifier
                  <input
                    value={settings.model}
                    onChange={(event) => setSettings({ ...settings, model: event.target.value })}
                  />
                </label>
                <label>
                  Reasoning effort
                  <select
                    value={settings.reasoningEffort}
                    onChange={(event) =>
                      setSettings({
                        ...settings,
                        reasoningEffort: event.target.value === "high" ? "high" : "max",
                      })
                    }
                  >
                    <option value="high">High</option>
                    <option value="max">Max</option>
                  </select>
                </label>
                <label>
                  Max output tokens
                  <input
                    type="number"
                    min="512"
                    max="16384"
                    step="512"
                    value={settings.maxOutputTokens}
                    onChange={(event) =>
                      setSettings({ ...settings, maxOutputTokens: Number(event.target.value) })
                    }
                  />
                </label>
                <div className="setting-row field-wide">
                  <div><strong>Thinking mode</strong><span>Expose DeepSeek&apos;s full reasoning capability.</span></div>
                  <Toggle
                    label="Thinking mode"
                    checked={settings.thinkingEnabled}
                    onChange={(thinkingEnabled) => setSettings({ ...settings, thinkingEnabled })}
                  />
                </div>
              </div>
            </div>

            <div className="settings-section">
              <div className="settings-heading">
                <Globe />
                <div><h3>Live web research</h3><p>Let DeepSeek verify matches, lines, and news.</p></div>
              </div>
              <div className="settings-grid">
                <div className="setting-row field-wide">
                  <div><strong>Web search</strong><span>Use DeepSeek&apos;s native server-side search tool.</span></div>
                  <Toggle
                    label="Web search"
                    checked={settings.webSearchEnabled}
                    onChange={(webSearchEnabled) => setSettings({ ...settings, webSearchEnabled })}
                  />
                </div>
                <label className="field-wide">
                  Maximum searches per answer: <strong>{settings.webSearchMaxUses}</strong>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={settings.webSearchMaxUses}
                    onChange={(event) =>
                      setSettings({ ...settings, webSearchMaxUses: Number(event.target.value) })
                    }
                  />
                </label>
              </div>
            </div>

            <div className="settings-section">
              <div className="settings-heading">
                <Shield />
                <div><h3>Access & limits</h3><p>Manage the free public allowance.</p></div>
              </div>
              <div className="settings-grid">
                <label>
                  Messages per day
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={settings.dailyMessageLimit}
                    onChange={(event) =>
                      setSettings({ ...settings, dailyMessageLimit: Number(event.target.value) })
                    }
                  />
                </label>
                <div className="setting-row">
                  <div><strong>Admin bypass</strong><span>Do not count your test messages.</span></div>
                  <Toggle
                    label="Admin bypass"
                    checked={settings.adminBypassLimit}
                    onChange={(adminBypassLimit) => setSettings({ ...settings, adminBypassLimit })}
                  />
                </div>
              </div>
            </div>

            <div className="settings-section">
              <div className="settings-heading">
                <Sliders />
                <div><h3>System instructions</h3><p>Shape every recommendation and research response.</p></div>
              </div>
              <label>
                System prompt
                <textarea
                  className="system-prompt"
                  value={settings.systemPrompt}
                  onChange={(event) => setSettings({ ...settings, systemPrompt: event.target.value })}
                />
              </label>
            </div>

            <div className="admin-actions">
              {error && <p className="admin-save-error">{error}</p>}
              <button
                className="button button-ghost"
                onClick={() => setSettings(serverDefaults)}
                type="button"
              >
                Revert unsaved
              </button>
              <button className="button button-primary" onClick={() => void saveSettings()} disabled={saving} type="button">
                {saving ? "Saving…" : "Save settings"}
              </button>
              <button className="icon-button logout-button" onClick={logout} aria-label="Log out of admin">
                <LogOut />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
