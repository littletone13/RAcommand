import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";

import { PORT } from "./config.js";
import { proposalRouter } from "./routes/proposals.js";
import { healthRouter } from "./routes/health.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());

app.use("/output", express.static(path.resolve("output")));

app.use("/api/health", healthRouter);
app.use("/api/proposals", proposalRouter);

app.get("/", (_req, res) => {
  res.json({
    name: "RAcommand — Commercial Roofing Proposal Builder",
    version: "0.1.0",
    endpoints: {
      health: "GET /api/health",
      generateProposal: "POST /api/proposals/generate",
      generateDemo: "GET /api/proposals/demo",
      listProposals: "GET /api/proposals",
    },
  });
});

app.listen(PORT, () => {
  console.log(`\n  RAcommand server running on http://localhost:${PORT}\n`);
  console.log(`  Endpoints:`);
  console.log(`    GET  /                        — API info`);
  console.log(`    GET  /api/health               — Health check`);
  console.log(`    GET  /api/proposals/demo        — Generate demo proposal`);
  console.log(`    POST /api/proposals/generate    — Generate from API data`);
  console.log(`    GET  /api/proposals             — List generated proposals\n`);
});

export default app;
