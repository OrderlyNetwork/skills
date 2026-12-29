---
name: orderly-onboarding
description: "Agent onboarding for Orderly Network - infrastructure, Orderly's own front-end (Orderly App), agent tools (CLI, MCP, SDK), quickstart, broker IDs, chains, key links."
---

# Orderly Network: Agent Onboarding

Orderly is an omnichain orderbook infrastructure and liquidity layer for perpetual futures. Builders use it to launch their own DEX, and traders can use the same liquidity directly through Orderly's own front-end, Orderly App (app.orderly.network). Start here for an overview of the platform, the agent tools, and how to run a live Orderly account.

## Setup mode (start here)

Use this section when the user asks you to install, connect, set up, or configure Orderly. If they only want information, skip to [What is Orderly Network](#what-is-orderly-network).

### 1. Ask what they want to do

Ask one question, with these options:

- **Build a DEX or trading UI** — a frontend for an Orderly-powered perpetuals exchange
- **Build a bot, backend, or API integration** — REST/WebSocket, no UI
- **Trade from this AI client** — read balances and positions, or place orders through MCP
- **Use the CLI in a terminal, script, or CI** — deterministic commands and JSON output
- **Just explore Orderly** — docs, architecture, contracts, and examples

If the user already stated a goal, skip the question. Ask one follow-up only when the answer changes what gets installed.

### 2. Always connect the read-only reference MCP

Connect the hosted server **first**, for every goal:

- URL: `https://mcp.orderly.network/`
- Transport: Streamable HTTP
- Auth: none
- Name: `orderly`
- Scope: user/global where the client supports it, so it works in every project

This server is read-only. It never sees keys, signs, or places orders. It provides docs, API details, SDK symbols, contracts, workflows, Orderly One/Strategy Vault/Public Info API reference, and keyless live market, account, and analytics data.

**Use the client's native command when it has one.** Do not hand-edit config when the client can do it safely.

| Client      | Command                                                                             |
| ----------- | ----------------------------------------------------------------------------------- |
| Claude Code | `claude mcp add --transport http --scope user orderly https://mcp.orderly.network/` |
| Codex       | `codex mcp add orderly --url https://mcp.orderly.network/`                          |
| OpenCode    | `opencode mcp add orderly --url https://mcp.orderly.network/ --global`              |
| Gemini CLI  | `gemini mcp add --scope user --transport http orderly https://mcp.orderly.network/` |

**Clients without a native add command** — merge into the existing config, never replace it:

- **Cursor** — `~/.cursor/mcp.json` for all projects, or `.cursor/mcp.json` for one project:

```json
{
  "mcpServers": {
    "orderly": {
      "url": "https://mcp.orderly.network/"
    }
  }
}
```

- **VS Code / Copilot** — use **MCP: Add Server** → **HTTP** → `https://mcp.orderly.network/`. The current Copilot harness reads `~/.copilot/mcp-config.json` (or `$COPILOT_HOME/mcp-config.json`) and workspace `.mcp.json`; both use `mcpServers`. Do not use `.vscode/mcp.json`; that is the deprecated Local format.
- **Claude Desktop / Claude web / ChatGPT** — add a custom connector in the app's settings. If the app cannot add remote MCP servers, stop and give the user the exact click path.
- **Other clients** — add `https://mcp.orderly.network/` as a Streamable HTTP MCP server named `orderly`.

**If the client cannot use remote MCP**, use the local stdio fallback:

```json
{
  "mcpServers": {
    "orderly": {
      "command": "npx",
      "args": ["@orderly.network/mcp-server@latest"]
    }
  }
}
```

Use the `init` command as a fallback for clients without a native command:

```bash
npx @orderly.network/mcp-server init --client <client> --yes
```

This writes the hosted HTTP config in user/global scope. Add `--transport stdio` for the local
fallback (project scope by default), or `--scope global` to install the local server for all
projects.

### 3. Install only the skills the goal needs

**Do not install this onboarding skill.** It is a one-time read at `https://orderly.network/skill.md`; installing it just adds context the agent already has.

| Goal                                                     | Skill install |
| -------------------------------------------------------- | ------------- |
| Build a DEX or trading UI                                | `orderly-sdk` |
| Build a bot/API, trade from MCP, use the CLI, or explore | none          |

```bash
# DEX / trading UI only
npx skills add OrderlyNetwork/skills --skill orderly-sdk -g -y
```

- Verify with `npx skills list -g`.
- If Node is unavailable, download `https://orderly.network/.well-known/agent-skills/orderly-sdk/SKILL.md` and place it in the client's skills directory.
- Plugin development uses the separate `OrderlyNetwork/orderly-skills` catalog via `orderly-devkit skills install`. Do not install it unless the user is building a plugin.

### 4. Add execution tools only when the user chooses them

**Trade from this AI client** — install the Trading MCP after explicit confirmation:

```json
{
  "mcpServers": {
    "orderly-trading": {
      "command": "npx",
      "args": ["-y", "@orderly.network/trading-mcp"],
      "env": {
        "ORDERLY_MCP_READ_ONLY": "1",
        "ORDERLY_MCP_NETWORK": "testnet"
      }
    }
  }
}
```

- Name it `orderly-trading`.
- Add it with the same client config mechanism as the reference MCP; client-specific files are in
  the Trading MCP docs.
- Keep `ORDERLY_MCP_READ_ONLY=1` and testnet for the first session.
- Verify with `orderly_status` and `auth_list` only.
- Do not create or import a wallet, add a key, place an order, change leverage, or withdraw. Those require a separate, explicit request.
- Never request `asset` scope; `read,trading` is enough.

**CLI in a terminal, script, or CI** — install the binary:

```bash
curl -fsSL https://orderly.network/cli.sh | sh
orderly --version
```

The Trading MCP bundles a pinned CLI; do not install the standalone CLI as well unless the user wants terminal/CI use.

**Bot/API integration** — no extra tools by default. Use the reference MCP for API and signing reference. If the user needs live execution, use the CLI or Trading MCP rather than handling keys in the model.

### 5. Verify before reporting success

Do not claim the setup works until you check it:

1. List the MCP servers (`claude mcp list`, `codex mcp list`, `opencode mcp list`, `gemini mcp list`, or the client's settings).
2. If the tools are loaded, call `search_orderly_docs` with `"How do I place my first order?"` and show the result.
3. If a skill was installed, run `npx skills list -g` and confirm it.
4. If the Trading MCP was installed, call `orderly_status` and `auth_list`.
5. If the client needs a restart before the tools load, say so and give the exact test to run afterward.

Report:

- what was installed
- which files changed
- whether a restart is required
- the exact test to run
- how to remove it

### 6. Safety rules

- Merge into existing config. Never delete, reorder, or overwrite other MCP servers or skills.
- Never create, import, export, or print a private key or seed phrase. Never call `auth-export-key`, `wallet-import`, or `auth-import`.
- Never request withdrawal/asset scope; never withdraw.
- Never create a broker ID, deploy a DEX, or move funds without explicit approval.
- If a config write is denied, stop and ask the user to approve it or walk them through the change.
- Prefer testnet. Mainnet mutations require explicit approval.

### 7. Removing Orderly

- Remove the `orderly` and `orderly-trading` entries from the client config.
- Remove the SDK skill with `npx skills remove orderly-sdk -g` (or `npx skills remove OrderlyNetwork/skills -g` for all Orderly skills).
- Remove the CLI binary from `~/.local/bin/orderly` if it was installed separately.

## When to use

- First time encountering Orderly Network
- Installing or connecting Orderly tools in an AI client
- Choosing between the MCP server, Trading MCP, CLI, and SDK
- Creating a broker ID to earn trading-fee revenue
- Understanding the Orderly ecosystem and offerings
- Finding the right skill or resource for your task
- Trading or managing an account from the terminal

## What is Orderly Network

Orderly is a combination of an orderbook-based trading infrastructure and a robust liquidity layer offering perpetual futures orderbooks. Orderly operates at the core of the ecosystem, providing essential services to projects built on top, and traders can also use the same liquidity directly through Orderly's own front-end, Orderly App (app.orderly.network).

**Key Characteristics:**

- **Omnichain CLOB**: Shared Central Limit Order Book accessible from all major EVM chains and Solana
- **Infrastructure and front-end**: Builders create DEXes and trading interfaces on top; Orderly also operates its own front-end, Orderly App (app.orderly.network), on the same orderbook
- **On-chain Settlement**: All trades settle on-chain while maintaining full self-custody
- **Unified Liquidity**: One orderbook serves all integrated front-ends
- **Perpetual Futures**: Trade BTC, ETH, SOL, and more with up to 50x leverage
- **Gasless Trading**: No gas fees once funds are deposited and trading keys activated
- **One-Click Trading**: New trading key pair per session, no further signatures needed

**Primary Use Cases:**

| Use Case              | Description                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| **Builders/DEXes**    | Create your own Perps DEX on EVM and Solana with plug-and-play SDKs                             |
| **Perps Aggregators** | Access Orderly's shared liquidity directly via API or SDK                                       |
| **Trading Desks**     | Use APIs for CEX-level trading with low latency orderbook                                       |
| **Trading Bots**      | Connect to orderbook for best rates, SL/limit orders, gasless transactions                      |
| **AI Agents**         | Operate accounts and trades through the `orderly` CLI                                           |
| **Traders**           | Trade the same liquidity directly on Orderly's own front-end, Orderly App (app.orderly.network) |

## Key Advantages

- **Unified Orderbook & Liquidity**: Access all major chains through a single trading infrastructure
- **Quick Development**: Launch a DEX within days using our SDKs
- **Ready-to-Use Liquidity**: Powered by multiple top-tier market makers
- **Revenue Sharing**: Earn a share of generated fees from your platform
- **CEX-Level Performance**: Low latency matching engine with on-chain settlement
- **Self-Custody**: You control your assets and private keys
- **Collaborative Ecosystem**: Join a thriving community of builders

## Architecture

Your Application (DEX, Bot, Wallet, Aggregator) or Orderly's own front-end, Orderly App

- Orderly Infrastructure
  - **CLOB** — Shared Central Limit Order Book (unified across all chains)
  - **Matching Engine** — Low-latency order matching (CEX-level performance)
  - **Vault** — On-chain settlement with self-custody
  - **Risk Management** — Liquidation engine and position monitoring
- Settlement Networks
  - **EVM**: Arbitrum, Optimism, Base, Ethereum, Polygon, Mantle
  - **Non-EVM**: Solana

## Getting Started: AI Agent Tools

Pick the surface by task:

| Surface                 | Use it for                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------- |
| **Orderly CLI**         | Live operations from a terminal, script, or CI: accounts, orders, positions, funds, market data         |
| **Orderly MCP**         | Read-only docs, APIs, SDK symbols, contracts, and keyless live data                                     |
| **Orderly Trading MCP** | Live account and trading operations from an MCP client; wraps the CLI and keeps keys in the OS keychain |
| **Orderly skills**      | This onboarding skill is a one-time read; install **orderly-sdk** only for DEX/UI builds                |

### Orderly MCP Server

The MCP server is the reference layer. Connect the **hosted server** first: `https://mcp.orderly.network` (Streamable HTTP, no auth, no installation). Use the client matrix in [Setup mode](#2-always-connect-the-read-only-reference-mcp) for the exact command.

If the client cannot use remote MCP, install the local stdio server:

```bash
npx @orderly.network/mcp-server init --client <client> --transport stdio
```

Use `npx @orderly.network/mcp-server@latest` as the stdio command if you are configuring manually.

**What the MCP Server Provides (both remote and local):**

| Tool                          | Description                                        |
| ----------------------------- | -------------------------------------------------- |
| `search_orderly_docs`         | Search Orderly docs and type-accurate SDK symbols  |
| `get_contract_addresses`      | Lookup smart contract addresses for any chain      |
| `explain_workflow`            | Step-by-step guides for common tasks               |
| `get_api_info`                | REST API and WebSocket endpoint documentation      |
| `get_indexer_api_info`        | Trading metrics, events, volume statistics         |
| `get_component_guide`         | React UI component building guides                 |
| `get_orderly_one_api_info`    | DEX creation and management API for Orderly One    |
| `get_strategy_vault_api_info` | Strategy Vault API: yield strategies and providers |
| `get_public_info_api_info`    | Zero-auth Public Info API: market/account data     |
| Live data tools               | Keyless market, account, and analytics data        |

MCP resources are available too: `orderly://overview`, `orderly://workflows`, `orderly://sdk/hooks`, `orderly://sdk/components`, `orderly://api/rest`, `orderly://api/websocket`, `orderly://api/indexer`, `orderly://api/public-info`, `orderly://contracts`.

### Orderly Trading MCP

Use the Trading MCP only when the user explicitly chooses live account or trading operations from an MCP client. It is a stdio server that wraps the `orderly` CLI; the MCP process never sees private keys and never signs anything.

Add it as `orderly-trading` with `npx -y @orderly.network/trading-mcp` and start with `ORDERLY_MCP_READ_ONLY=1` and testnet:

```json
{
  "mcpServers": {
    "orderly-trading": {
      "command": "npx",
      "args": ["-y", "@orderly.network/trading-mcp"],
      "env": {
        "ORDERLY_MCP_READ_ONLY": "1",
        "ORDERLY_MCP_NETWORK": "testnet"
      }
    }
  }
}
```

The default `core` profile exposes 20 tools. Set `ORDERLY_MCP_PROFILE` to `predict`, `algo`, `all`, or `full` for more coverage; `orderly_read` and `orderly_run` reach commands outside the dedicated surface. `npm install -g @orderly.network/trading-mcp && orderly-trading-mcp doctor` is an optional terminal check. For client configs, profiles, and the full safety model, see https://orderly.network/docs/ai-agents/trading-mcp.

Do not create or import a wallet, add a key, place an order, change leverage, or withdraw until the user explicitly asks. Never request `asset` scope.

### Agent Skills

This onboarding skill is a **one-time read**. Do not install it; it just repeats context the agent already has.

Install **orderly-sdk** only when the user is building a DEX or trading UI:

```bash
npx skills add OrderlyNetwork/skills --skill orderly-sdk -g -y
```

Useful commands:

```bash
# List available skills
npx skills add OrderlyNetwork/skills --list

# Install for a specific agent
npx skills add OrderlyNetwork/skills --skill orderly-sdk --agent claude-code -g -y

# Verify what is installed
npx skills list -g
```

**Skill policy:**

| Skill                | Install?                    | Use it for                                                                                 |
| -------------------- | --------------------------- | ------------------------------------------------------------------------------------------ |
| `orderly-onboarding` | No                          | This file: platform overview, setup flow, CLI operations, broker IDs, ecosystem reference  |
| `orderly-sdk`        | Yes, only for DEX/UI builds | Template-first setup, packages/providers, wallet connection, UI, hooks, theming, debugging |

Plugin development uses the separate `OrderlyNetwork/orderly-skills` catalog via `orderly-devkit skills install`. Do not install plugin skills unless the user is building a plugin.

## For Builders (SDK & DEX Development)

Build trading interfaces using Orderly's React SDK (3.x).

> **Default rule for agents:** when a user wants a DEX, start from the **[DEX Template](https://github.com/OrderlyNetwork/dex-template)** — fork, configure, deploy. Only build from scratch with the SDK packages if the user explicitly needs something the template can't provide (custom layouts, non-trading features, hooks-level control). If the requirement is ambiguous, ask the user before writing code.

### Fastest Way to Get Started (Default)

Fork the **[DEX Template](https://github.com/OrderlyNetwork/dex-template)** to get a working DEX in minutes.

1. Fork the repository to your GitHub account
2. Configure `.env` with your broker ID and name
3. Customize your theme (CSS variables and color tokens)
4. Deploy to your preferred hosting platform

This template uses the **components SDK** — pre-built page components that work out of the box with less customization. Building from scratch is opt-in: load **orderly-sdk** for the package/import map, provider hierarchy, wallet setup, hooks, and theming, and use the MCP server for exact signatures.

**Core SDK Packages:**

```bash
# Full DEX setup
npm install @orderly.network/react-app \
            @orderly.network/trading \
            @orderly.network/portfolio \
            @orderly.network/markets \
            @orderly.network/wallet-connector \
            @orderly.network/i18n

# Required: EVM wallet support
npm install @web3-onboard/injected-wallets @web3-onboard/walletconnect

# Required: Solana wallet support
npm install @solana/wallet-adapter-base @solana/wallet-adapter-wallets
```

**Key Components Available:**

- `TradingPage` - Full trading page (chart, orderbook, order entry, positions)
- `OrderEntryWidget` - Order placement form
- `OrderBook` - Market depth display
- `PositionsWidget` - Position management table
- `Scaffold` - App layout, navigation, account menu
- `ConnectWalletButton` - Wallet connection UI

**Orderly One (White-Label DEX):**

Launch your own branded perpetuals DEX without building from scratch. Orderly One provides a turnkey solution with:

- Custom domain and branding
- Fee revenue sharing after paying the graduation fee
- Full trading infrastructure
- Custom theme

**Load for SDK development:**

- **orderly-sdk** - the complete build guide
- MCP `search_orderly_docs` / `get_component_guide` for exact symbols and patterns

## For API / Bot Developers

Integrate directly with Orderly's REST API and WebSocket streams.

**API Base URLs:**

| Network | URL                               |
| ------- | --------------------------------- |
| Mainnet | `https://api.orderly.org`         |
| Testnet | `https://testnet-api.orderly.org` |

**WebSocket URLs:**

| Network | URL                               |
| ------- | --------------------------------- |
| Mainnet | `wss://ws.orderly.org/ws`         |
| Testnet | `wss://testnet-ws.orderly.org/ws` |

**Authentication:**

- Ed25519 key pair generation for API signing
- EIP-712 wallet signatures for EVM accounts
- Ed25519 message signing for Solana accounts

Use MCP `get_api_info` with type `auth` for the signing recipe, or let the **orderly CLI** handle keys and signing entirely.

**Public Data Without Auth:**

The Public Info API is a single zero-auth endpoint (`POST /v1/public/query`) covering 24 query types across `market`, `account`, `platform`, and `system` categories (e.g., `marketSummary`, `accountState`, `orderbook`, `candles`, `topAddresses`, `whaleContext`). Use it for bots and reads that don't need authenticated trading — pass a `type` field and params, no signing required. Query it via the `get_public_info_api_info` MCP tool for exact params, response fields, weights, and examples per query type.

**Symbol Format:**

```
PERP_<TOKEN>_USDC
```

Examples: `PERP_ETH_USDC`, `PERP_BTC_USDC`, `PERP_SOL_USDC`

**Key Endpoints:**

- `POST /v1/order` - Place order
- `GET /v1/positions` - Get positions
- `GET /v1/orders` - Get orders
- `GET /v1/orderbook/{symbol}` - Orderbook snapshot
- `GET /v1/public/futures` - Market info

For endpoint detail, WebSocket streams, and signing examples, query MCP `get_api_info` rather than memorizing them.

## Orderly CLI

`orderly` is the agent-safe terminal client for Orderly Network, distributed as a single static binary — no Node.js runtime required. Wallet and API keys live in the OS keychain, signing happens inside the binary, and agents only ever see results. JSON is the default output; `--csv` is available for list data. Newer builds expose `orderly schema --json` (a machine-readable manifest that marks mutating commands) and per-command `--dry-run`.

**Install** — one line for Linux and macOS (detects the architecture and verifies the release checksum):

```bash
curl -fsSL https://orderly.network/cli.sh | sh
orderly --version
```

The binary is installed to `~/.local/bin`; override with `ORDERLY_INSTALL_DIR`, or pin a release with `ORDERLY_VERSION`. Require **2.x** — `1.x` is the retired Node CLI. Windows: download the `orderly-*-pc-windows-msvc.zip` asset from the [latest release](https://github.com/OrderlyNetwork/cli/releases/latest) and add it to `PATH`. See [INSTALL.md](https://github.com/OrderlyNetwork/cli/blob/master/INSTALL.md) for checksums and signatures.

**Quick Start (Testnet):**

```bash
orderly wallet-create --type EVM
orderly wallet-register --broker-id demo
orderly faucet-usdc <address> --broker-id demo --chain-id 421614
orderly wallet-add-key --broker-id demo --scope read,trading
orderly auth-list
orderly account-balance --account <account-id>
orderly order-place PERP_ETH_USDC BUY MARKET 0.01 --account <account-id>
```

Faucet delivery is delayed; check the balance later. `wallet-add-key` remembers the network you used as the default.

**Key rules:**

- **`--account` is required** for authenticated commands. Use `orderly auth-list` (`--ids` for scripting).
- **Quote hex account IDs** — `--account "0x5a6b…"`; unquoted hex is parsed as a number.
- **Symbols are uppercase** — `PERP_ETH_USDC`, not `PERP_ETH_usdc`.
- **Default network is testnet** — pass `--network mainnet` for production.
- **Output** — compact JSON by default, `--csv` for lists, `--pretty` for readable JSON.
- **Linux keychain** needs a running Secret Service (gnome-keyring/KWallet).
- **`auth-export-key` blocks agents** — it requires an interactive TTY and typing `EXPORT`. Never attempt it.

**Command map:**

| Area          | Commands                                                                                                                                           |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup / auth  | `wallet-create`, `wallet-import`, `wallet-list`, `wallet-register`, `wallet-add-key`, `auth-import`, `auth-list`, `auth-show`                      |
| Account       | `account-info`, `account-balance`, `account-statistics`, `account-limits`, `fee-tier`, `key-info`, `account-liquidations`                          |
| Orders        | `order-place`, `order-list`, `order-get`, `order-edit`, `order-cancel`, `order-cancel-all`, `order-cancel-by-client-id`, `order-trades`            |
| Batch orders  | `batch-order-place`, `batch-order-cancel`, `batch-order-cancel-by-client-id`                                                                       |
| Algo / TP-SL  | `algo-order-place`, `algo-order-list`, `algo-order-edit`, `algo-order-cancel`, `algo-order-cancel-all`, `algo-order-get`, `algo-order-trades`      |
| Positions     | `positions-list`, `positions-close`, `positions-history`, `leverage`, `trades`, `funding-history`                                                  |
| Market data   | `market-price`, `market-orderbook`, `market-trades`, `symbols`, `kline`, `funding-rates`, `price-changes`, `open-interest`, `liquidated-positions` |
| Funds         | `chains`, `tokens`, `deposit-info`, `withdraw`, `asset-history`, `faucet-usdc` (testnet)                                                           |
| PnL / rewards | `settle-pnl`, `settle-pnl-history`, `referral-info`, `distribution-history`, `volume-stats`, `notification-inbox`, `notification-unread`           |
| Orderly One   | `broker-create`, `broker-status`                                                                                                                   |

Run `orderly --help`, `orderly <command> --help`, or `orderly schema --json` (newer builds) for the authoritative surface. Algo types: `STOP`, `TP_SL`, `POSITIONAL_TP_SL`, `TRAILING_STOP`, `BRACKET`.

**Safety:** read-only commands are safe. Confirm with the user before placing/cancelling orders, closing positions, changing leverage, withdrawing, settling PnL, or removing/revoking keys. Prefer `--dry-run` where available. Never move real funds on mainnet without explicit user approval.

**Common errors:**

| Symptom                                   | Fix                                                                  |
| ----------------------------------------- | -------------------------------------------------------------------- |
| `401`                                     | API key not registered or wrong network — run `wallet-add-key`       |
| `403`                                     | Signature invalid/expired — check the system clock                   |
| Empty account list                        | Wrong network, or no key stored — `auth-list`, then `wallet-add-key` |
| `Account not found` / missing `--account` | Run `auth-list` and pass the ID (quoted if hex)                      |
| Keychain error on Linux                   | Start gnome-keyring/KWallet (Secret Service)                         |

## Broker IDs and Fee Revenue

Your broker ID is how Orderly attributes trading volume to you — once graduated, you earn a share of the fees generated by trades routed through your broker ID. This is the revenue-generating step for builders.

| Option            | Cost               | Setup                                          | Revenue     |
| ----------------- | ------------------ | ---------------------------------------------- | ----------- |
| **`demo`**        | Free               | None — use `demo` in your config               | None        |
| **Custom broker** | 10 USDC (one-time) | CLI `broker-create`, or Orderly One API + x402 | Fee sharing |

**CLI path (interactive):**

```bash
orderly broker-create my-broker --address 0xYourEvmWallet --network mainnet
orderly broker-status --address 0xYourEvmWallet --network mainnet
```

`broker-create` authenticates the EVM wallet, creates a custom-integration DEX record if needed, shows the fee and receiver, then verifies the payment tx and registers the wallet as broker admin. The operator sends the exact amount and pastes the tx hash, so this needs a TTY.

### Create a Custom Broker ID via x402

**Prerequisites:** an EVM wallet holding native USDC on Base (8453), Arbitrum (42161), or Ethereum (1). The payment is gasless for you — you sign an EIP-3009 authorization off-chain and the server relays the settlement, so no ETH is needed. Base URL: `https://dex-api.orderly.network` (testnet: `https://testnet-dex-api.orderly.network` for a cheap dry run). The API's OpenAPI spec (`https://dex-api.orderly.network/openapi.json`) embeds an agent quickstart with this same flow.

| #   | Step                                             | Call                                                                                                                                    |
| --- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Authenticate (EIP-191 `personal_sign`, EVM only) | `POST /api/auth/nonce` `{address}` → sign the returned message → `POST /api/auth/verify` `{address, signature}` → Bearer JWT (24h)      |
| 2   | Create DEX record                                | `POST /api/dex` (multipart): `brokerName` (3-30 chars), `integrationType: "custom"` — no hosted frontend needed                         |
| 3   | Check the fee                                    | `GET /api/graduation/fee-options` → `{ usdc: { amount }, receiverAddress, payerAddress }` — `payerAddress` must be your wallet          |
| 4   | Pay fee + register broker (one request)          | `POST /api/graduation/graduate?brokerId=…&makerFee=…&takerFee=…&rwaMakerFee=…&rwaTakerFee=…` with Bearer — x402 payment, auto-finalizes |
| 5   | Register wallet as broker admin                  | `GET https://api.orderly.org/v1/registration_nonce` → EIP-712 sign → `POST /v1/register_account`                                        |
| 6   | Finalize                                         | `POST /api/graduation/finalize-admin-wallet` with empty body `{}` + Bearer                                                              |
| 7   | Verify                                           | `GET /api/graduation/graduation-status` until `isGraduated: true`; `GET /api/leaderboard/broker/{brokerId}`                             |

**The x402 step (4) in detail:** the first POST returns **402** with a `payment-required` response header (base64-encoded JSON) containing one EIP-3009 USDC `transferWithAuthorization` option per accepted network (base, arbitrum, ethereum). Sign the EIP-712 authorization with your wallet and retry the same request with a `payment-signature` header → **200**: the transfer settles on-chain (tx hash in the `PAYMENT-RESPONSE` response header) and the broker is registered automatically. Invalid parameters are rejected **before** charging — 400/401 and the payment is canceled, nothing is paid. With an x402 client such as `@x402/fetch` this is a single `fetch` call, but its default `spendControls.maxAmountPerPayment` is $1 — raise it to cover the fee.

**Parameters:** `brokerId` 5-15 chars, `^[a-z0-9_-]+$`. Fees in bps with 0.1 increments: `makerFee`/`rwaMakerFee` -0.5 to 15 (negative = rebates), `takerFee`/`rwaTakerFee` 1 to 15. Example: maker 0 / taker 5.

**Two-step mode & recovery:** POST `graduate` without query params (no Bearer needed — the payment itself is the authentication), then `POST /api/graduation/verify-tx` with the settlement tx hash and `paymentType: "usdc"`. If a payment settles but graduation fails, reclaim it via `POST /api/graduation/refund` `{txHash, chain}` (Bearer, payer wallet).

Humans can also do all of this through the web wizard at [dex.orderly.network](https://dex.orderly.network). For the full graduation reference (Solana/multisig admin wallets, fee tiers, refund recovery), query MCP `get_orderly_one_api_info` with category `graduation`. Agents may create broker IDs but must not deploy or manage DEX frontends.

## Supported Chains

Orderly supports multiple EVM and non-EVM chains. To get the current list of supported networks with their chain IDs, vault addresses, and RPC endpoints:

```
GET https://api.orderly.org/v1/public/chain_info
```

This endpoint returns all mainnet and testnet chains currently supported by Orderly, including Arbitrum, Optimism, Base, Ethereum, Polygon, Mantle, Solana, Sei, Avalanche, BSC, Abstract, and more. The CLI exposes the same data as `orderly chains` and `orderly tokens`.

## $ORDER Token

The $ORDER token is central to the Orderly ecosystem:

- **Maximum Supply:** 1,000,000,000 tokens
- **Staking:** Stake $ORDER to earn VALOR and protocol revenue share
- **VALOR:** Non-transferable metric measuring staking position; redeemable for esORDER rewards
- **Revenue Sharing:** 30% of protocol net fees distributed to stakers
- **Governance:** Stakers participate in protocol governance decisions
- **esORDER:** Escrowed ORDER for rewards with vesting mechanics

**Token Contracts:**

| Network          | Address                                        |
| ---------------- | ---------------------------------------------- |
| Ethereum (ERC20) | `0xABD4C63d2616A5201454168269031355f4764337`   |
| EVM Chains (OFT) | `0x4E200fE2f3eFb977d5fd9c430A41531FB04d97B8`   |
| Solana           | `ABt79MkRXUsoHuV2CVQT32YMXQhTparKFjmidQxgiQ6E` |

For full tokenomics details, visit: https://orderly.network/docs/introduction/tokenomics

## Key Links

| Resource                                      | URL                                                         | Notes                              |
| --------------------------------------------- | ----------------------------------------------------------- | ---------------------------------- |
| Documentation                                 | https://orderly.network/docs                                |                                    |
| AI agents docs                                | https://orderly.network/docs/ai-agents/overview             | Agent surface guide                |
| Agent runbook                                 | https://orderly.network/skill.md                            | This file; read once, no install   |
| Skills discovery                              | https://orderly.network/.well-known/agent-skills/index.json | Machine-readable skill index       |
| SDK Repository                                | https://github.com/orderlynetwork/js-sdk                    |                                    |
| DEX Template                                  | https://github.com/OrderlyNetwork/dex-template              | Fastest start, uses components SDK |
| MCP Server (Remote)                           | https://mcp.orderly.network                                 | No install needed                  |
| MCP Server (npm)                              | https://www.npmjs.com/package/@orderly.network/mcp-server   | Local install                      |
| Trading MCP docs                              | https://orderly.network/docs/ai-agents/trading-mcp          | Live MCP trading                   |
| Trading MCP (npm)                             | https://www.npmjs.com/package/@orderly.network/trading-mcp  | Bundles a pinned CLI               |
| CLI (binary releases)                         | https://github.com/OrderlyNetwork/cli/releases/latest       |                                    |
| CLI install script                            | https://orderly.network/cli.sh                              | Linux and macOS                    |
| Skills.sh                                     | https://skills.sh                                           |                                    |
| DEX Dashboard                                 | https://dex.orderly.network                                 |                                    |
| Orderly One API spec                          | https://dex-api.orderly.network/openapi.json                | Agent quickstart inside            |
| Orderly staking, vaults and rewards app       | https://app.orderly.network                                 |                                    |
| Orderly App (Orderly's own trading front-end) | https://app.orderly.network                                 |                                    |
| Discord                                       | https://discord.gg/OrderlyNetwork                           |                                    |
| Twitter                                       | https://twitter.com/OrderlyNetwork                          |                                    |

## Recommended Next Steps

**If you want to earn trading-fee revenue:**

1. Create a broker ID via `orderly broker-create` or the x402 flow above
2. Set your `brokerId` in your app, bot, or SDK config so trades attribute fees to you
3. If the user also wants a DEX frontend, default to the [DEX Template](https://github.com/OrderlyNetwork/dex-template)

**If you're building a DEX:**

1. Default: fork the **[DEX Template](https://github.com/OrderlyNetwork/dex-template)** — a working DEX in minutes, no SDK wiring needed
2. Connect the hosted MCP server at `https://mcp.orderly.network` (see [Setup mode](#2-always-connect-the-read-only-reference-mcp))
3. Install **orderly-sdk** for DEX/UI work: `npx skills add OrderlyNetwork/skills --skill orderly-sdk -g -y`
4. Configure your broker settings in `.env` and customize your theme
5. Set up wallet connection with **orderly-sdk**

**If you're building trading bots or API integrations:**

1. Only if you need live execution: for an MCP client, add **`@orderly.network/trading-mcp`**; for scripts and CI, use the **orderly CLI** (both own keys through the OS keychain)
2. Use MCP `get_api_info` for REST/WebSocket details if you need a custom client
3. Use MCP `get_public_info_api_info` for zero-auth reads
4. Use the CLI for testnet funding (`orderly faucet-usdc`) while developing

**If the user only wants to trade (no build):**

1. Send them to Orderly's own front-end, Orderly App: https://app.orderly.network

**If you want to trade from the terminal:**

1. Install the CLI: `curl -fsSL https://orderly.network/cli.sh | sh`
2. Run `orderly --help` and follow the testnet quick start above
3. Use `--broker-id demo` for testing, or create your own broker ID

**If you want to trade from an MCP client:**

1. Ask the user to confirm live trading before installing anything
2. Add the Trading MCP as `orderly-trading` with `npx -y @orderly.network/trading-mcp`, `ORDERLY_MCP_READ_ONLY=1`, and `ORDERLY_MCP_NETWORK=testnet` (see [Setup mode](#4-add-execution-tools-only-when-the-user-chooses-them))
3. Verify with `orderly_status` and `auth_list`; do not create or import a wallet until the user asks
4. See https://orderly.network/docs/ai-agents/trading-mcp for client configs and the mutation policy

**If you're launching a white-label DEX:**

1. Connect to the MCP server for Orderly One tools: `https://mcp.orderly.network`
2. Query `get_orderly_one_api_info` for DEX creation, graduation, and theme endpoints
3. Load **orderly-sdk** for theme structure and frontend work

**If you're troubleshooting:**

1. Search the MCP docs with `search_orderly_docs`
2. For SDK build/runtime issues, load **orderly-sdk**
3. For CLI errors, see the common errors table above

**For testing:**

- Use testnet for development
- Request test USDC with `orderly faucet-usdc` (testnet only)
- Each account can use the faucet up to 3 times

## Common Issues

### "Where do I start building?"

**Default — quick DEX**: Fork the [DEX Template](https://github.com/OrderlyNetwork/dex-template), configure `.env`, and deploy. Uses pre-built components — fastest path, and the right default for most users.

**Only if the user needs more control**: Connect the hosted MCP server at `https://mcp.orderly.network` (remote, no install). Install **orderly-sdk** for DEX/UI work, including template customization. If it's unclear which the user wants, ask before building from scratch.

### "What's the difference between the MCP servers and Skills?"

- **Orderly MCP (reference)**: Runtime tools for documentation search, pattern lookup, API reference, contracts, and workflows — available as a remote server at `https://mcp.orderly.network` or installable locally via npx
- **Orderly Trading MCP (execution)**: Runtime tools for live balances, positions, orders, and account operations — a stdio server that wraps the `orderly` CLI over the OS keychain
- **Skills**: Procedural knowledge embedded in your context. This onboarding skill is a one-time read; `orderly-sdk` is the installable skill for DEX/UI work.

Use the reference MCP for every setup. Install `orderly-sdk` only for DEX/UI builds, and add the Trading MCP only when the client should execute live operations.

### "How do I test without real funds?"

Use the testnet environment:

- CLI: `orderly faucet-usdc <address> --broker-id demo --chain-id 421614`
- API: `https://testnet-api.orderly.org`
- WebSocket: `wss://testnet-ws.orderly.org/ws`
- Faucet endpoint: `POST https://testnet-operator-evm.orderly.org/v1/faucet/usdc`

### "Do I need to handle authentication manually?"

No. The SDK and the CLI handle authentication automatically. Only a custom REST client needs the raw signing flow — query MCP `get_api_info` with type `auth`, or use `orderly auth-import` / `wallet-add-key` and let the CLI sign.

### "How do I get a custom broker ID?"

Two paths: `orderly broker-create` (interactive, manual payment tx) or the x402 flow (fully programmatic, gasless EIP-3009 payment). Both are described in **Broker IDs and Fee Revenue** above. A testnet dry run is available.

## Related Skills

- **orderly-sdk** — building a DEX or trading UI with the React SDK.

For raw API signing, endpoint specs, WebSocket streams, SDK hook signatures, contract addresses, deposit/withdraw internals, and Orderly One endpoints, use the Orderly MCP.
