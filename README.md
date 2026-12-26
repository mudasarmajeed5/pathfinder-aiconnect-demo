# Pathfinder — AI Connect course adviser

A standalone Next.js App Router + TypeScript demo of TensorPass AI Connect. The visitor connects their own AI account, and the adviser can search or read a fictional course catalog through a stateless, same-origin MCP endpoint. The site holds no provider API key or real student data.

## Run locally

Prerequisites: Node.js 24+ and npm. Run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Browse the sample catalog or open Course adviser, connect an account using AI Wallet or the supported web connection options, then ask **Beginner development under $50**. The expected tool results are Web Foundations and Practical TypeScript. Treat AI wording as generated output, not verified product facts.

A TensorPass site key enables additional site features such as free answers; generate your own through the official process after signing in, set `NEXT_PUBLIC_TENSORPASS_SITE_KEY` in `.env.local`, and rebuild. The key is public, but provider credentials must remain in the wallet. See [the official example](https://github.com/tensorpass/aiconnect/tree/main/examples/nextjs).

## Architecture

- Server-rendered Next.js catalog; a small client boundary constructs `AiConnect`, `AiConnectProvider` and `AiChatPanel`.
- The SDK's MCP source calls `/api/mcp` on the same origin, so no CORS configuration is needed.
- Read-only `search_courses` and `get_course` tools validate inputs with Zod and return public sample data.
- Shared chat policy and SDK result validation; a process-wide 120 requests/minute cap and 16 KiB request limit. This global cap is only a demo protection; use deployment-grade per-visitor and shared limits in production.
- No mutations, payments, enrollments or credentials handled by the MCP server.

## Verification

```sh
npm run typecheck
npm run build
npm test
```

Tests run the actual SDK McpToolSource against the actual route handler, and test deterministic catalog filtering. Live inference needs a connected visitor account and is separate from local integration verification. No provider responses are simulated or represented as live results.

## Attribution

Independent example, not affiliated with TensorPass. Integration pattern follows TensorPass's Apache-2.0 [Next.js example](https://github.com/tensorpass/aiconnect/tree/main/examples/nextjs). Catalog, design and tests are original demonstration content.

## Screenshots

![Desktop catalog](docs/desktop.png)

![AI Connect panel with real SDK connection options](docs/assistant.png)

![Mobile catalog](docs/mobile.png)

Screenshots show the locally running production build before connecting a visitor AI account.
