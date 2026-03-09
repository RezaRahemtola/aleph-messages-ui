# Aleph Messages UI — Design

## Tech Stack
- React + Vite + TypeScript
- wagmi v2 + viem — wallet connection (EVM browser wallets)
- shadcn/ui + Tailwind — UI components
- `@aleph-sdk/client` + `@aleph-sdk/ethereum` — Aleph network interaction

## Architecture
Single-page app, one main view:

1. **Header** — app title + wallet connect button
2. **Message Form** (shown when wallet connected):
   - Message Type — select: POST or AGGREGATE
   - Channel — text input (default: "TEST")
   - Post Type — text input (POST only)
   - Key — text input (AGGREGATE only)
   - Content — textarea for JSON content
   - Tags — optional comma-separated input (POST only)
   - Submit button
3. **Result Panel** — shows response (item_hash, status) + link to explorer (`https://explorer.aleph.cloud/...`)

## Flow
1. User connects wallet via wagmi
2. `getAccountFromProvider(window.ethereum)` creates Aleph account
3. `new AuthenticatedAlephHttpClient(account)` creates client
4. On submit: `client.createPost(...)` or `client.createAggregate(...)` based on type
5. Display result with explorer link

## Key Decisions
- No backend — all client-side
- JSON validation on content before submit
- Minimal state (React state only)
- Single page, no routing
