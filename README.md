# CounterCapper Free

A deployment-ready rebuild of CounterCapper: one free CS2 betting research model, no accounts, local conversation history, and a private operator console.

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS 4
- DeepSeek V4 Flash through DeepSeek's Anthropic-compatible Messages API
- DeepSeek native web search

## Run locally

1. Install Node.js 20 or newer and pnpm.
2. Copy `.env.example` to `.env.local`.
3. Add your DeepSeek API key, admin password, and quota-signing secret.
4. Install and start:

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

## Required secrets

```env
DEEPSEEK_API_KEY=sk-...
ADMIN_PASSWORD=use-a-long-unique-password
QUOTA_SECRET=use-a-different-long-random-value
```

The remaining variables in `.env.example` are optional defaults.

## Admin panel

Press **Ctrl + Shift + A** anywhere in the site. Enter `ADMIN_PASSWORD` to unlock it.

The panel can adjust:

- model identifier;
- DeepSeek thinking on/off;
- `high` or `max` reasoning effort;
- web search on/off and maximum searches;
- maximum output tokens;
- public daily message limit;
- admin quota bypass;
- the complete system instructions.

Panel changes update the server's active runtime configuration, so new public chats use them immediately. A copy is also saved in the administrator's local browser. Environment variables remain the durable defaults.

This design avoids adding a database. Runtime changes can be lost when a serverless instance restarts and may not automatically fan out to other concurrent instances. If you later want panel changes to remain permanent across every server instance, connect `lib/runtime-settings.ts` to a durable store such as Firestore, Redis, or Postgres.

## Five-message quota

The public API uses two best-effort controls:

- a signed, HTTP-only daily quota cookie;
- an in-memory counter keyed by a hashed network address.

This is a practical database-free limit, but it is not abuse-proof. Clearing cookies or moving between serverless instances can reset part of the count. For strict enforcement, replace `lib/quota.ts` with a durable rate-limit store.

## DeepSeek integration

The server calls:

```text
https://api.deepseek.com/anthropic/v1/messages
```

Defaults:

- model: `deepseek-v4-flash`;
- thinking: enabled;
- effort: `max`;
- native web-search tool: enabled;
- maximum searches per answer: 6.

The API key stays server-side. Never prefix it with `NEXT_PUBLIC_`.

## Deploy

The project is standard Next.js and can be imported or converted by most modern hosting tools. Configure the environment variables in the host's secret manager and use:

```bash
pnpm build
pnpm start
```

The AI route allows up to 180 seconds because max reasoning plus expanded web search can take longer than a normal chat request. Confirm that your chosen hosting plan supports that request duration.

## Important product notes

- Chat history is stored only in browser `localStorage`.
- There are no user accounts, payments, or odds/statistics database.
- Current-data questions depend on DeepSeek web search and the sources it can access.
- The system prompt tells the model not to fabricate lines and to return a clear `PASS` when no reliable price is available.
- The included Terms and Privacy pages are starter copy, not legal advice. Have them reviewed before a public launch.
