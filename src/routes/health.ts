import { Router } from "express";
import { apiConfig } from "../config.js";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const integrations = {
    eagleview: {
      configured: Boolean(apiConfig.eagleview.clientId),
      baseUrl: apiConfig.eagleview.baseUrl,
    },
    ghl: {
      configured: Boolean(apiConfig.ghl.apiKey),
      locationId: apiConfig.ghl.locationId || "(not set)",
    },
    asana: {
      configured: Boolean(apiConfig.asana.accessToken),
    },
  };

  res.json({
    status: "ok",
    uptime: process.uptime(),
    integrations,
  });
});
