import dotenv from "dotenv";
import { ApiConfig } from "./types.js";

dotenv.config();

export const PORT = parseInt(process.env.PORT || "3000", 10);

export const apiConfig: ApiConfig = {
  eagleview: {
    baseUrl:
      process.env.EAGLEVIEW_BASE_URL ||
      "https://webservices-integrations.eagleview.com",
    clientId: process.env.EAGLEVIEW_CLIENT_ID || "",
    clientSecret: process.env.EAGLEVIEW_CLIENT_SECRET || "",
    username: process.env.EAGLEVIEW_USERNAME || "",
    password: process.env.EAGLEVIEW_PASSWORD || "",
  },
  ghl: {
    baseUrl:
      process.env.GHL_BASE_URL || "https://services.leadconnectorhq.com",
    apiKey: process.env.GHL_API_KEY || "",
    locationId: process.env.GHL_LOCATION_ID || "",
  },
  asana: {
    baseUrl: "https://app.asana.com/api/1.0",
    accessToken: process.env.ASANA_ACCESS_TOKEN || "",
    workspaceId: process.env.ASANA_WORKSPACE_ID || "",
  },
};

export const contractorDefaults = {
  companyName: process.env.COMPANY_NAME || "R&A Contracting",
  contactName: process.env.COMPANY_CONTACT || "",
  phone: process.env.COMPANY_PHONE || "",
  email: process.env.COMPANY_EMAIL || "",
  address: process.env.COMPANY_ADDRESS || "",
  licenseNumber: process.env.COMPANY_LICENSE || "",
  logo: process.env.COMPANY_LOGO_URL || "",
};

export const proposalDefaults = {
  taxRate: parseFloat(process.env.TAX_RATE || "0.0825"),
  validityDays: parseInt(process.env.PROPOSAL_VALIDITY_DAYS || "30", 10),
  warrantyTerms:
    process.env.WARRANTY_TERMS ||
    "Workmanship warranty: 5 years from date of completion. Manufacturer material warranty per manufacturer specifications. Warranty does not cover damage from acts of God, neglect, or unauthorized modifications.",
  paymentSchedule: [
    { description: "Deposit upon signing", percentage: 30, dueEvent: "Contract execution" },
    { description: "Materials delivered", percentage: 30, dueEvent: "Material delivery confirmation" },
    { description: "Substantial completion", percentage: 30, dueEvent: "Substantial completion inspection" },
    { description: "Final payment", percentage: 10, dueEvent: "Final walkthrough and punch list completion" },
  ],
};
