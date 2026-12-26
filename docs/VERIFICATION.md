# Local verification

- Node 24.24.0; npm 11.21.3; Next.js 16.5.3.
- `npm run typecheck` passed.
- `npm test`: 8 passed, 0 failed. Tests include the actual SDK MCP source and actual route handler.
- `npm run build` passed and generated the static catalog plus dynamic MCP route.
- Headless Chromium: browser rendered six courses, opened actual AI Connect UI showing connection options, had no page errors, and fit a 390px viewport without horizontal overflow.
- An HTTP request to the running production MCP endpoint returned Web Foundations and Practical TypeScript for beginner development under $49.
- The site key has not been created. No wallet, provider, or live inference was connected or tested.
