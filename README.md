# Pathfinder — AI Connect learning roadmap

A Next.js + TypeScript portfolio demo that turns a fictional course catalog into prerequisite-safe learning plans. It combines deterministic planning with TensorPass AI Connect: the application calculates the facts, and the visitor's connected AI can explain them using the same read-only MCP tool.

![Roadmap planner](docs/roadmap.png)

## Run

Node.js 24+ and npm:

```sh
npm ci
npm run dev
```

Open http://localhost:3000, choose a skill level, goal, weekly hours and total USD budget in **Build my roadmap**, then generate a preview. Select **Explain with my AI** to hand those exact inputs to the actual AI Connect panel. No model account is needed for the deterministic preview.

### Architecture and design choices

| Layer | Implementation |
|---|---|
| Catalog | Eight fictional listings with stable IDs, prices, hours, prerequisites and skills in `lib/catalog.ts`. |
| Planning | `lib/roadmap.ts` walks the goal's dependency graph in prerequisite order, credits explicitly self-reported prior knowledge, deduplicates required courses, and computes exact totals plus whole-week sequential estimates. |
| UI | App Router, responsive catalog, guided form, clearly labelled feasible or budget-shortfall preview, stale-input protection and explicit AI handoff. |
| AI | `AiConnect`, `AiConnectProvider` and `AiChatPanel`. A documented module ref queues the user's own question; `chatPolicy.ts` requests tool-grounded explanations rather than invented plans. |
| MCP | Same-origin stateless `/api/mcp`, with `search_courses`, `get_course` and `plan_roadmap` using Zod validation, read-only/closed-world annotations and SDK result checks. |

The browser preview and `plan_roadmap` call one shared algorithm. The model does not determine course IDs, prerequisite ordering, cost, or estimated weeks. A budget-shortfall result shows the full required sequence and exact shortfall; it never quietly skips a prerequisite. Hours/week controls pacing, not course availability or a fixed deadline. Skill levels are self-reported assumptions, not assessed competencies. Prices, hours and prerequisites are local sample data, not external course listings or offers.

The demo stores no provider API key or student records. The public endpoint has a 16 KiB request cap and simple process-wide 120 requests/minute cap; production would use a trusted per-visitor identifier and shared limiter.

## Reproducible evaluation

Input values below are the exact `plan_roadmap` arguments (`currentSkillLevel`, `goal`, `hoursPerWeek`, `totalBudgetUsd`).

| Skill / goal | h/week | Budget | Expected ordered course IDs | Cost / hours / weeks | Status |
|---|---:|---:|---|---|---|
| beginner / full-stack | 8 | $200 | web-foundations → typescript → react-next | $187 / 71 / 10 | feasible; $13 remaining |
| beginner / full-stack | 8 | $186 | same required sequence | $187 / 71 / 10 | budget_shortfall: $1 |
| typescript-ready / full-stack | 8 | $99 | react-next | $99 / 36 / 5 | feasible; prior web + TS knowledge credited |
| beginner / ai-apps | 8 | $321 | web-foundations → typescript → react-next → workflow → ai-apps | $321 / 119 / 17 | feasible |
| beginner / automation | 1 | $0 | workflow → automation-reliability | $110 / 38 / 38 | budget_shortfall: $110 |
| beginner / defensive-security | 6 | $134 | cyber-basics → defensive-security-lab | $134 / 48 / 8 | feasible |

Run the automated checks:

```sh
npm run typecheck
npm test
npm run build
```

Tests cover deterministic results, exact budget boundaries, malformed inputs, levels and prerequisites, stable topological order, unique course IDs, weekly-capacity and total invariants across all goals/levels, SDK registration, validation errors and equality between local plans and MCP tool results. Browser smoke checks and an HTTP call to the running production route verify the actual entry point. See [verification](docs/VERIFICATION.md).

### Live visitor-account verification

The project owner ran the first evaluation row locally with a connected ChatGPT visitor account, without a TensorPass site key. Their screenshot shows the actual SDK's completed “Computing your learning roadmap” tool activity and an explanation matching the deterministic preview: three courses, $187, 71 hours, approximately 10 weeks at 8 hours/week, and $13 remaining. The connected session was not independently replayed. The following steps reproduce the test and cover additional cases.

![Actual AI Wallet roadmap result, supplied by the project owner](docs/live-wallet-roadmap.png)

1. Use a supported desktop browser with the [official AI Wallet extension](https://github.com/tensorpass/aiconnect#try-it-in-one-minute) installed. Connect a provider account you own through its protected UI, or use the offered supported web sign-in. Never share credentials in the repo.
2. Start the app locally. If a public TensorPass site key is available for the chosen domain, put it in `.env.local` as `NEXT_PUBLIC_TENSORPASS_SITE_KEY=tpk_...` and restart/rebuild. The [official Next.js example](https://github.com/tensorpass/aiconnect/tree/main/examples/nextjs) documents key creation and deployment. Without a key, the SDK still offers wallet/web connection; free-answer features need a key. The local demo does not create an account or key.
3. Generate the first evaluation row and click **Explain with my AI**. Expect the exact question to be queued in the SDK, connection to complete, and the roadmap tool to run. Inspect the tool activity and compare the model's course IDs, $187 cost, 71 hours and 10 estimated weeks to the preview.
4. Repeat with $186 and then with TypeScript readiness and $99. The former must say over budget by $1; the latter should credit prior knowledge and return only react-next.
5. Record model/provider, actual tool trace and whether the explanation matched. Test failed connection and retry separately. These checks demonstrate real inference, not just an opened SDK panel.

## Screenshots

- [Desktop landing](docs/desktop-hero.png)
- [Full page](docs/desktop.png)
- [Feasible plan](docs/roadmap.png)
- [Budget shortfall](docs/roadmap-infeasible.png)
- [SDK prompt queued before account connection](docs/assistant.png)
- [Mobile planner](docs/mobile-roadmap.png)
- [Mobile SDK connection panel](docs/mobile-assistant.png)

The linked preview screenshots are captured from the running production build, not mockups. The live-wallet screenshot above is supplied by the project owner from a separate local run; it documents the successful first evaluation case. The additional live cases remain to be checked.

## Attribution

Independent example, not affiliated with TensorPass. Integration pattern follows TensorPass's Apache-2.0 [Next.js example](https://github.com/tensorpass/aiconnect/tree/main/examples/nextjs). The fictional catalog, plan calculation, UI and tests are demonstration code.
