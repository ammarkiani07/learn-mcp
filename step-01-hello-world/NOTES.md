# Step 01: Hello World — Notes

Live `/mcp` URL: https://learn-mcp-step-01.ammarkiani07.workers.dev/mcp

## What this server is

A minimal remote MCP server on Cloudflare Workers, written in TypeScript, served
over Streamable HTTP at `/mcp` with no auth yet. The handler is Cloudflare's
stateless `createMcpHandler` (from `agents/mcp/server`) with MCP SDK v2
(`@modelcontextprotocol/server`). The handler is created once at module level;
its factory builds a fresh `McpServer` for every request, so no request data is
kept in module scope.

### Tools

- `greet` — takes a required `name` and returns a friendly greeting. Read-only, idempotent.
- `get_time` — takes an optional IANA `timezone` (for example `Asia/Karachi`) and returns
  the current time; defaults to UTC and returns a clear error for an unknown zone. Read-only.

## How to run, test and deploy

Run these from inside `step-01-hello-world/`:

```bash
npm install          # install dependencies (first time)
npm run dev          # local Worker (cf dev), default http://localhost:5173/mcp
npm run typecheck    # cf workers types && tsc (type-check only, no emit)
npm run check        # format, lint and type checks
npm test             # Vitest in the Workers runtime (@cloudflare/vitest-plugin)
npm run deploy       # build and deploy to Cloudflare with cf deploy
```

Local check with the MCP Inspector (against `npm run dev`):

```bash
npx @modelcontextprotocol/inspector --cli http://localhost:5173/mcp --transport http --method tools/list
npx @modelcontextprotocol/inspector --cli http://localhost:5173/mcp --transport http --method tools/call --tool-name greet --tool-arg name=Ammar
```

Deploy: sign in with `npx cf auth login` (approved in the browser), then `npx cf deploy`.
The Worker deploys as `learn-mcp-step-01` and its public URL is
`https://learn-mcp-step-01.ammarkiani07.workers.dev/mcp`.

## Testing notes

- `npm test` covers `greet`, `get_time`, the unknown-time-zone error, and a
  20-name concurrent `greet` test to prove the server keeps no state between requests.
- The tests send the 2026-07-28 per-request `_meta` envelope
  (`io.modelcontextprotocol/protocolVersion`, `clientCapabilities`) and the
  `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name` headers.

## Reflection

- **What I learned:** how a remote MCP server works on Cloudflare Workers — one stateless handler with a per-request server factory, and tools defined by name, description and Zod schemas.
- **What was hard and how I got past it:** GitHub and Cloudflare sign-in used passwordless accounts, so we used git commands with Git Credential Manager and the Cloudflare CLI login; the first deploy also needed a `workers.dev` subdomain, which we registered with the Cloudflare API.
- **What I will learn next on my own:** how to design clear tool descriptions and let the model pick the right tool in Step 02.
