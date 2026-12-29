# Orderly Network Skills

AI Agent Skills for Orderly Network — perpetual futures trading infrastructure and Orderly's own front-end, Orderly App.

Two skills, split by intent:

- **orderly-onboarding** — a **one-time read** at <https://orderly.network/skill.md>. It covers setup, the `orderly` CLI, accounts, orders, positions, funds, broker IDs, and the MCPs. Do not install it; it just repeats context the agent already has.
- **orderly-sdk** — install this when building a DEX or trading UI with the React SDK.

Everything else (REST/WS endpoints, auth signing, SDK hook signatures, contracts, workflows, Orderly One) lives in the Orderly MCP server, the reference layer these skills point at. Live account and trading operations are available through the separate Orderly Trading MCP, which wraps the CLI.

## Installation

### Read the onboarding runbook (no install)

Point your agent at:

```text
https://orderly.network/skill.md
```

The agent reads it once, asks what you want to do, and installs only what that needs. The read-only Orderly MCP is always connected first.

### Install the SDK skill (DEX/UI builds only)

**Global** (available across all projects):

```bash
npx skills add OrderlyNetwork/skills --skill orderly-sdk -g -y
```

**Local** (project-specific):

```bash
npx skills add OrderlyNetwork/skills --skill orderly-sdk -y
```

### Target Specific Agents

Install for specific agents:

```bash
# Claude Code
npx skills add OrderlyNetwork/skills --skill orderly-sdk --agent claude-code -g -y

# Cursor
npx skills add OrderlyNetwork/skills --skill orderly-sdk --agent cursor -g -y

# OpenCode
npx skills add OrderlyNetwork/skills --skill orderly-sdk --agent opencode -g -y

# VS Code
npx skills add OrderlyNetwork/skills --skill orderly-sdk --agent vscode -g -y

# Codex
npx skills add OrderlyNetwork/skills --skill orderly-sdk --agent codex -g -y
```

### List Available Skills

```bash
npx skills add OrderlyNetwork/skills --list
```

### Global vs Local Installation

**Global (`-g` flag):**

- Skills available across all your projects
- Installed to user-level directory
- Good for agents working across multiple repos

**Local (no flag):**

- Skills specific to the current project
- Creates `.skills/` in the repo
- Can be committed to version control

## Available Skills

| Category            | Skill                | Install?    | Description                                                                                                   |
| ------------------- | -------------------- | ----------- | ------------------------------------------------------------------------------------------------------------- |
| **Getting Started** | `orderly-onboarding` | No          | **READ ONCE** at <https://orderly.network/skill.md> — setup runbook and agent-surface chooser (MCP, CLI, SDK) |
| **SDK / React**     | `orderly-sdk`        | DEX/UI only | Build or customize a DEX/UI with the React SDK: template, providers, wallets, components, hooks, theming      |

## Skill Details

### orderly-onboarding

Read this once at <https://orderly.network/skill.md>; do not install it. It is the setup runbook and platform reference.

- What Orderly is: architecture, key characteristics, use cases, supported chains
- Agent surfaces: when to use the CLI, the reference MCP, the Trading MCP, or a skill
- MCP server setup for both the reference server and the Trading MCP, including the safety model
- `orderly` install and version requirements, command discovery
- Testnet quickstart and account setup
- Command map for accounts, orders, algo/TP-SL, positions, market data, and funds
- CLI gotchas (`--account`, hex quoting, symbol case, output formats) and safety rules
- Broker ID creation: CLI path and the programmatic x402 flow
- $ORDER token, key links, recommended next steps, and common questions

### orderly-sdk

Install this only when building a DEX or trading interface.

- Fork `dex-template` as the default path
- Correct package and import map (there is no `@orderly.network/react`)
- Provider hierarchy, `OrderlyAppProvider` configuration
- Wallet connection: EVM, Solana, Privy
- Page components and hooks, with pointers to the MCP for full signatures
- `--oui-*` theming and chart colors
- Tailwind/Vite build setup
- Debugging table for the common failure modes

## Recommended Setup for AI Agents

1. **Read the onboarding runbook** — <https://orderly.network/skill.md>. Do not install it. It asks what the user wants to do and installs only what that goal needs.
2. **Connect the hosted reference MCP** — `https://mcp.orderly.network/` (Streamable HTTP, no auth). Use the client's native MCP command; the runbook has the matrix.
3. **Install the SDK skill only for DEX/UI builds:**
   ```bash
   npx skills add OrderlyNetwork/skills --skill orderly-sdk -g -y
   ```
4. **Optional execution:** add `@orderly.network/trading-mcp` only when the client should execute live operations, starting with `ORDERLY_MCP_READ_ONLY=1` and testnet. Install the CLI only for terminal/CI use:
   ```bash
   curl -fsSL https://orderly.network/cli.sh | sh
   ```

**Minimal setup:** read the runbook + connect the reference MCP. That is enough for docs, API, SDK, and contract work. Add `orderly-sdk` only when building a DEX/UI, and Trading MCP/CLI only when the user chooses live operations.

## Development

### Prerequisites

- Node.js 20+
- Yarn

### Setup

```bash
yarn install
```

### Validate Skills

```bash
yarn validate
```

Checks every `skills/*/SKILL.md` for valid frontmatter, a `name` matching its directory, a non-empty description within the length limit, required sections, and existing local file references.

### Lint

```bash
yarn lint
yarn lint:fix
```

### Format

```bash
yarn format
yarn format:check
```

### Releasing

Distribution is git-based: pushing to `master` is the release. `npx skills add OrderlyNetwork/skills` reads the repository directly, so new installs and `npx skills update` pick up the latest commit. Tags (`vX.Y.Z`) are human-readable milestones only and do not trigger a publish workflow. The npm package `@orderly.network/skills` is private and is not part of the distribution path.

## Project Structure

```
orderly-skills/
├── skills/
│   ├── orderly-onboarding/
│   │   └── SKILL.md
│   └── orderly-sdk/
│       └── SKILL.md
├── scripts/
│   └── validate-skills.ts
├── package.json
├── tsconfig.json
├── eslint.config.mjs
├── .prettierrc
└── README.md
```

## Links

- [Orderly Documentation](https://orderly.network/docs)
- [AI Agents Documentation](https://orderly.network/docs/ai-agents/overview)
- [Orderly SDK](https://github.com/OrderlyNetwork/js-sdk)
- [Orderly CLI](https://github.com/OrderlyNetwork/cli)
- [DEX Template](https://github.com/OrderlyNetwork/dex-template)
- [Orderly Discord](https://discord.gg/OrderlyNetwork)
- [Skills Documentation](https://skills.sh)

## License

MIT
