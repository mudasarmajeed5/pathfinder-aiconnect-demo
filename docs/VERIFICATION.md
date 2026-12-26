# Verification: guided learning roadmap

## Automated
- Node 24.24.0; npm 11.21.3; Next.js 16.5.3; AI Connect packages 0.1.27.
- `npm ci`, `npm run typecheck`, `npm test`, `npm run build`: pass.
- 19 tests, 19 pass, 0 fail, including the actual AI Connect McpToolSource and actual route handler.
- Evaluated all six README cases directly; exact course IDs, total cost/hours/weeks and status matched.
- Invariant coverage: 4 goals × 3 skill levels × 3 pace values, with deterministic repetition, unique IDs, prerequisites before dependent courses, contiguous whole-week schedule, capacity and totals.
- Invalid input returns an explicit MCP validation error; roadmap schema declares four bounded required inputs and read-only, non-destructive closed-world annotations.

## Production HTTP and browser
- Actual Next.js production server: 1440, 768, 390 and 320px viewports, with touch emulation at mobile widths. No horizontal overflow or page errors; the SDK dialog and composer fit all four viewports.
- Default full-stack preview: $187, 71 hours, 10 weeks, three course IDs.
- Change budget to $186: stale-preview AI button disabled, then generate and show $1 shortfall with all required courses retained.
- TypeScript-ready level and $99: one course, two assumed prerequisites.
- Category filter, search, empty state, reset: pass.
- Clicking **Explain with my AI** opens the actual SDK panel and queues the exact goal, skill level, hours/week and total budget in the visible question. The panel shows the real account connection options; no provider answer is fabricated.
- Actual HTTP `tools/call` to `/api/mcp` for full-stack/default inputs returned the same $187, 10-week path and IDs as the frontend.
- Captured desktop, mobile, feasible/infeasible preview, and actual SDK pre-connection screenshots from the served build.

## Owner-performed live visitor-account check
- The project owner ran the local app using a connected ChatGPT visitor account, with no TensorPass site key, and supplied [this screenshot](live-wallet-roadmap.png).
- The screenshot shows the exact beginner / full-stack / 8 hours/week / $200 question, a completed “Computing your learning roadmap” SDK tool activity, and the response: three courses, $187, 71 hours, approximately 10 weeks and $13 remaining, with no shortfall. These totals match the deterministic preview.
- This is owner-supplied evidence, not an independently replayed session. No private account identifiers or credentials are visible in the screenshot.

## Not verified
The automated and production-browser checks above were performed without a connected AI account or site key. The additional manual live cases ($186 budget and TypeScript-ready with $99), failed connections, and retry after failure have not been verified.
