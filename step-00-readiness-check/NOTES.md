# Step 00: Readiness Check — Notes

## Tool versions

| Tool | Version |
| --- | --- |
| Node.js | v26.13.1 |
| npm | 11.20.0 |
| git | 2.56.1 |
| npx cf | 1.4.0 |

Fork: https://github.com/ammarkiani07/learn-mcp (synced with `panaversity/learn-mcp` main on 2026-12-26).

## The seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Yes | Forked and synced the repo; read the diff of this file; committed, tagged `step-00-done` and pushed to my fork with git (GitHub Desktop sign-in was blocked by passwordless account). |
| 2. The terminal | Yes | Ran `node --version`, `npm --version`, `git --version`, `npx cf --version` and the PowerShell environment variable test; fixed npm being blocked by the PowerShell execution policy. |
| 3. Reading TypeScript | Yes, after review | Q1 first answered A; reviewed the Zod schema (`z.number().int().positive()`): `2.5` is not a whole number, so `safeParse` fails before `fetch` and the function returns the validation message. Re-read book lessons 14.4, 14.5 and 14.8. |
| 4. HTTP, JSON and APIs | Yes | Ran `curl -i https://api.github.com/repos/panaversity/learn-mcp`: status `200 OK`, `Content-Type: application/json; charset=utf-8`, `default_branch` is `main`; a missing repo returns `404`. |
| 5. SQL basics | Yes | `WHERE` filters rows before `GROUP BY`, so order 12 (total 50) is removed and Lahore Traders drops out through the `JOIN`; Karachi Foods has 300 + 200 = 500. |
| 6. Keeping secrets safe | Yes | Locally `NEON_URL` comes from `.dev.vars` (ignored by git, commit `.dev.vars.example`); in production it is set with `cf workers secrets update NEON_URL`; if a key leaks, rotate it first (new key, revoke old). |
| 7. Working with Claude in a Claude project | Yes, adapted | Working with an AI coding agent in a local folder: plan before edits, approve commands, agent never commits or pushes unless I explicitly ask. Still to do: add the bootcamp skills (`work-checker`, `practice-questions`) to my Claude account. |

## Reflection

- **What I learned:** how a small Zod schema stops bad input before any request is sent, and how `WHERE` runs before `GROUP BY` in SQL.
- **What was hard and how I got past it:** setting up Git and GitHub sign-in; got past it by syncing the fork on the web, updating the clone with git, and using git commands after GitHub Desktop password sign-in was blocked.
- **What I will learn next on my own:** how to build and deploy my first remote MCP server in Step 01 with Cloudflare Workers.
