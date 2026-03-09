# Aleph Messages UI — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Simple SPA to connect an EVM wallet and send POST/AGGREGATE messages to Aleph Cloud.

**Architecture:** React SPA with wagmi for wallet, @aleph-sdk for Aleph interaction. Single form view, no routing.

**Tech Stack:** React, Vite, TypeScript, wagmi v2, viem, shadcn/ui, Tailwind, @aleph-sdk/client, @aleph-sdk/ethereum

---

### Task 1: Scaffold Vite + React + TypeScript project

**Step 1: Create project**

```bash
cd /Users/reza/Documents/work/freelance/libertai/aleph-messages-ui
npm create vite@latest . -- --template react-ts
```

**Step 2: Install dependencies**

```bash
npm install
npm install wagmi viem @tanstack/react-query
npm install @aleph-sdk/client @aleph-sdk/ethereum
npm install @rainbow-me/rainbowkit
```

**Step 3: Setup Tailwind + shadcn**

```bash
npx shadcn@latest init
```

Select: TypeScript, default style, slate base color, CSS variables = yes.

**Step 4: Add shadcn components**

```bash
npx shadcn@latest add button card input label select textarea badge
```

**Step 5: Clean up defaults**

- Remove `src/App.css` contents
- Replace `src/App.tsx` with a simple `<div>Aleph Messages UI</div>`

**Step 6: Verify it runs**

```bash
npm run dev
```

**Step 7: Commit**

```bash
git init && git add -A && git commit -m "chore: scaffold vite react-ts project with deps"
```

---

### Task 2: Configure wagmi + RainbowKit

**Files:**
- Create: `src/config/wagmi.ts`
- Modify: `src/main.tsx`

**Step 1: Create wagmi config**

Create `src/config/wagmi.ts`:

```typescript
import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { mainnet } from "wagmi/chains";

export const config = getDefaultConfig({
  appName: "Aleph Messages UI",
  projectId: "YOUR_WALLETCONNECT_PROJECT_ID", // placeholder, works without for injected
  chains: [mainnet],
});
```

**Step 2: Wrap app with providers in `src/main.tsx`**

```typescript
import React from "react";
import ReactDOM from "react-dom/client";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { config } from "./config/wagmi";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <App />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  </React.StrictMode>
);
```

**Step 3: Verify wallet connect button works**

Add `<ConnectButton />` from `@rainbow-me/rainbowkit` to App.tsx, run dev server, confirm MetaMask popup appears.

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: configure wagmi and rainbowkit providers"
```

---

### Task 3: Build the layout and header

**Files:**
- Create: `src/components/Header.tsx`
- Modify: `src/App.tsx`

**Step 1: Create Header component**

```typescript
import { ConnectButton } from "@rainbow-me/rainbowkit";

export function Header() {
  return (
    <header className="flex items-center justify-between p-4 border-b">
      <h1 className="text-xl font-bold">Aleph Messages</h1>
      <ConnectButton />
    </header>
  );
}
```

**Step 2: Update App.tsx**

```typescript
import { Header } from "./components/Header";

function App() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="max-w-2xl mx-auto p-6">
        <p className="text-muted-foreground">Connect your wallet to get started.</p>
      </main>
    </div>
  );
}

export default App;
```

**Step 3: Verify layout renders correctly**

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add header with wallet connect button"
```

---

### Task 4: Build the message form

**Files:**
- Create: `src/components/MessageForm.tsx`
- Modify: `src/App.tsx`

**Step 1: Create MessageForm component**

The form should have:
- **Message Type**: shadcn Select — "POST" or "AGGREGATE"
- **Channel**: Input, default "TEST"
- **Post Type**: Input, shown only when type=POST
- **Key**: Input, shown only when type=AGGREGATE
- **Content**: Textarea for JSON
- **Tags**: Input, comma-separated, shown only when type=POST
- **Submit**: Button

Use React `useState` for all form state. On submit, call a prop `onSubmit(data)`.

Form data type:

```typescript
export type MessageType = "POST" | "AGGREGATE";

export interface MessageFormData {
  messageType: MessageType;
  channel: string;
  postType?: string;
  key?: string;
  content: string;
  tags?: string;
}
```

**Step 2: Wire form into App.tsx**

Show form only when `useAccount().isConnected` is true. Pass `onSubmit` handler that logs for now.

**Step 3: Verify form renders, conditional fields show/hide correctly**

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add message form with conditional fields"
```

---

### Task 5: Aleph SDK integration — send messages

**Files:**
- Create: `src/lib/aleph.ts`
- Modify: `src/App.tsx`

**Step 1: Create Aleph helper**

`src/lib/aleph.ts`:

```typescript
import { AuthenticatedAlephHttpClient } from "@aleph-sdk/client";
import { getAccountFromProvider } from "@aleph-sdk/ethereum";
import type { MessageFormData } from "../components/MessageForm";

export interface AlephResult {
  itemHash: string;
  address: string;
  messageType: string;
  explorerUrl: string;
}

export async function sendAlephMessage(
  data: MessageFormData
): Promise<AlephResult> {
  const account = await getAccountFromProvider(window.ethereum);
  const client = new AuthenticatedAlephHttpClient(account);

  let result: any;

  if (data.messageType === "POST") {
    const content = JSON.parse(data.content);
    result = await client.createPost({
      postType: data.postType || "custom",
      content,
      channel: data.channel,
      address: account.address,
      inline: true,
      tags: data.tags ? data.tags.split(",").map((t) => t.trim()) : undefined,
      sync: true,
    });
  } else {
    const content = JSON.parse(data.content);
    result = await client.createAggregate({
      key: data.key || "default",
      content,
      channel: data.channel,
      address: account.address,
      sync: true,
    });
  }

  const itemHash = result.item_hash;
  const explorerUrl = `https://explorer.aleph.cloud/address/ETH/${account.address}/message/${data.messageType}/${itemHash}`;

  return {
    itemHash,
    address: account.address,
    messageType: data.messageType,
    explorerUrl,
  };
}
```

**Step 2: Wire into App.tsx**

Call `sendAlephMessage(data)` in the `onSubmit` handler. Add loading state and error state. Store the result.

**Step 3: Test with MetaMask connected, send a POST message to TEST channel**

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: integrate aleph SDK for sending messages"
```

---

### Task 6: Build the result panel

**Files:**
- Create: `src/components/ResultPanel.tsx`
- Modify: `src/App.tsx`

**Step 1: Create ResultPanel component**

Display:
- Status badge (success/error)
- Item hash (monospaced, truncated with copy button)
- Message type
- Link to explorer (opens in new tab)
- Error message if failed

Use shadcn Card + Badge components.

**Step 2: Wire into App.tsx**

Show ResultPanel below the form when there's a result or error.

**Step 3: Verify result panel appears after successful send**

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add result panel with explorer link"
```

---

### Task 7: Polish and final touches

**Step 1: Add JSON validation**

In MessageForm, validate content is valid JSON before calling onSubmit. Show inline error if invalid.

**Step 2: Add loading state to submit button**

Show spinner/disabled state while sending.

**Step 3: Dark mode support**

shadcn/ui supports dark mode by default via `class` strategy. Add a simple toggle or just default to system preference.

**Step 4: Final commit**

```bash
git add -A && git commit -m "feat: add json validation, loading state, polish"
```
