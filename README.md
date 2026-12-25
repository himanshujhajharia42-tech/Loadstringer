# SYNAPSE Source Studio

A private-first Lua/Luau source editor and sharing library built with Next.js, Better Auth, and Neon Postgres.

## Features
- Email/password accounts and private script libraries
- Create, edit, import, search, and download Lua/Luau source files
- Private, unlisted, and public visibility
- Revocable share links with SHA-256 token hashing
- Public links display source as inert text; this application never executes uploaded code

## Stack
- Next.js App Router, TypeScript, React
- Neon Postgres
- Better Auth
- Vercel

## Environment
- DATABASE_URL
- BETTER_AUTH_SECRET

## Local development
```bash
npm install
npm run dev
```

Schema migrations are maintained in `db/schema.sql`. Never expose server environment variables to the browser.
