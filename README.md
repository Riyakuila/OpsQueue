# Ops Queue

A small request triage and assignment app built with Next.js (App Router), TypeScript, Prisma, SQLite, Zod, and Vitest.

## Getting Started

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000] in your browser. The first time the app loads, it automatically seeds the SQLite database from `seed.json` if the tables are empty. Any new requests or assignments you make will stay saved even after restarting the server.

## Screenshot

![Ops Queue UI](./docs/Screenshot.png)

### Running Tests & Lint

```bash
npm test
npm run lint
```

## API Endpoints

- **`GET /api/queue`** — Seeds the database on first run if needed, then returns all agents (including their used and remaining capacity) along with all requests ordered by priority, creation time, and ID.
- **`POST /api/requests`** — Validates the incoming request (`title`, `priority`, `skill`, `effortPoints`) with Zod, generates a unique ID and `createdAt` timestamp on the server, and saves it as unassigned. Returns `201` on success or `400` with details if the input is invalid or malformed.
- **`POST /api/assign`** — Runs the assignment logic on unassigned requests inside a single database transaction and returns `{ assignedCount, unassignedIds }`.

## Design Notes

### Data Model
I used two tables in SQLite via Prisma: `Agent` and `Request`. Since SQLite doesn't have a native array type, agent skills are stored as a JSON string. Rather than storing a separate `remainingCapacity` column that could get out of sync, I calculate each agent's remaining capacity on the fly from their total capacity minus the effort points of their currently assigned requests.

### Assignment Logic
I kept the core assignment logic in a standalone function (`src/lib/assign.ts`) separate from the database code so it's straightforward to read and unit test. When assignment runs:
1. It subtracts already-assigned work from each agent's capacity.
2. It filters down to unassigned requests and sorts them by `priority`, then `createdAt`, then `id`.
3. For each request, it checks for agents with the matching skill (`no_matching_skill` if none) and enough remaining capacity (`no_capacity` if none).
4. Among eligible agents, it picks the one who will have the most capacity left after taking the request, breaking ties by the lowest agent ID.
5. All updates are written together in a Prisma transaction so nothing gets partially saved.

### Assumptions
- New requests created through the app get a server-generated ID (`R-<8-char UUID>`) so they never clash with the seeded IDs (`R101`–`R109`).
- Clicking **Run assignment** again never touches existing assignments. If no new requests were added and no capacity changed, it returns `assignedCount: 0` and leaves everything as is.
- Auto-seeding is wrapped in a shared promise so two simultaneous requests on startup won't try to insert the seed data twice.

### What I'd Improve With More Time
I would add a way to mark requests as completed or unassign them so agent capacity can be freed up over time, along with a lightweight lock/version check on the assignment route to prevent race conditions if two coordinators click **Run assignment** at the exact same moment.

## Use of AI tools
I did not use any AI tools for planning, coding, debugging, testing or writing README file.

## Time Spent & Incomplete Items

- **Time spent:** ~4 hours 
- **Incomplete items:** None — all core requirements, persistence, filters, validation, and tests are in place.

