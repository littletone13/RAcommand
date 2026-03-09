# RAcommand

Commercial roofing proposal builder — integrates EagleView, GoHighLevel (The Lead Toolbox), and Asana to generate professional roofing documents.

## Quick Start

```bash
npm install
cp .env.example .env     # configure your API keys
npm run dev               # starts dev server on :3000
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | API info |
| `GET` | `/api/health` | Health check + integration status |
| `GET` | `/api/proposals/demo` | Generate a demo proposal (mock data) |
| `POST` | `/api/proposals/generate` | Generate proposal from live API data |
| `GET` | `/api/proposals` | List generated proposals |

## Generate a Proposal

```bash
# Demo (uses mock data — no API keys needed)
curl http://localhost:3000/api/proposals/demo

# From GHL opportunity + EagleView report
curl -X POST http://localhost:3000/api/proposals/generate \
  -H "Content-Type: application/json" \
  -d '{
    "opportunityId": "your-ghl-opportunity-id",
    "eagleviewOrderId": "your-eagleview-order-id"
  }'
```

## Integrations

| Service | Purpose | Config |
|---------|---------|--------|
| **EagleView** | Roof measurements (squares, pitch, facets, waste) | `EAGLEVIEW_*` env vars |
| **GoHighLevel** | CRM contacts & opportunities (The Lead Toolbox) | `GHL_API_KEY`, `GHL_LOCATION_ID` |
| **Asana** | Job/project tracking sync | `ASANA_ACCESS_TOKEN`, `ASANA_WORKSPACE_ID` |

## Scripts

```bash
npm run dev        # dev server with hot reload
npm run build      # compile TypeScript
npm run start      # run compiled build
npm run test       # run tests
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

## Project Structure

```
src/
├── api/              # API clients (EagleView, GHL, Asana)
├── proposals/        # Proposal builder, PDF generator, HTML template
├── routes/           # Express route handlers
├── config.ts         # Environment config + defaults
├── types.ts          # TypeScript type definitions
└── server.ts         # Express app entry point
```

## Output

Generated proposals (PDF + HTML) are saved to `output/` and served at `/output/filename`.
