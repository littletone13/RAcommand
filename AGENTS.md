# AGENTS.md

## Cursor Cloud specific instructions

### Project Overview

RAcommand is a commercial roofing proposal builder API. It pulls roof measurement data (EagleView), client/CRM data (GoHighLevel/The Lead Toolbox), and job tracking data (Asana) to generate professional PDF proposals.

### Running the Dev Server

```bash
npm run dev    # Express server on port 3000, hot-reloads via tsx watch
```

The demo endpoint (`GET /api/proposals/demo`) works without any API keys configured — it uses mock data. This is the quickest way to verify the system is working.

### Key Gotchas

- **Puppeteer** requires `--no-sandbox` flag in this environment. This is already configured in `src/proposals/pdf.ts`.
- **PDF generation** takes ~2-3 seconds per proposal due to Chromium startup. The HTML version generates instantly.
- The `output/` directory is created automatically on first proposal generation.
- All API integrations gracefully degrade — if no API keys are configured, the system still works with mock data via the demo endpoint.

### Commands Reference

See `README.md` for full docs. Key commands: `npm run dev`, `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`.
