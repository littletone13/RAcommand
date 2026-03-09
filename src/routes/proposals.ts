import { Router, Request, Response } from "express";
import fs from "fs/promises";
import path from "path";

import { buildProposal } from "../proposals/builder.js";
import { generateProposalPDF, generateProposalHTML } from "../proposals/pdf.js";
import { getMockMeasurement } from "../api/eagleview.js";
import { getMockContact, getMockOpportunity } from "../api/ghl.js";
import { getReport } from "../api/eagleview.js";
import { getContact, getOpportunity } from "../api/ghl.js";
import { ProposalGenerationRequest } from "../types.js";

export const proposalRouter = Router();

proposalRouter.get("/demo", async (_req: Request, res: Response) => {
  try {
    const measurement = getMockMeasurement();
    const contact = getMockContact();
    const opportunity = getMockOpportunity();

    const proposalData = buildProposal(measurement, contact, opportunity, {
      roofSystem: "tpo_60mil",
      includeInsulation: true,
      includeTearOff: true,
    });

    const { pdfPath, htmlPath } = await generateProposalPDF(proposalData);

    res.json({
      message: "Demo proposal generated successfully",
      proposal: {
        number: proposalData.proposalNumber,
        total: proposalData.total,
        client: proposalData.client.name,
        property: `${proposalData.property.address}, ${proposalData.property.city}`,
      },
      files: {
        pdf: `/output/${path.basename(pdfPath)}`,
        html: `/output/${path.basename(htmlPath)}`,
      },
    });
  } catch (error) {
    console.error("Demo proposal error:", error);
    res.status(500).json({
      error: "Failed to generate demo proposal",
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

proposalRouter.post("/generate", async (req: Request, res: Response) => {
  try {
    const body = req.body as ProposalGenerationRequest;

    let measurement;
    if (body.eagleviewOrderId) {
      measurement = await getReport(body.eagleviewOrderId);
    } else {
      measurement = getMockMeasurement(body.propertyAddress);
    }

    let contact;
    let opportunity;
    if (body.opportunityId) {
      opportunity = await getOpportunity(body.opportunityId);
      contact = opportunity.contact;
    } else if (body.contactId) {
      contact = await getContact(body.contactId);
    } else {
      contact = getMockContact();
    }

    const proposalData = buildProposal(
      measurement,
      contact,
      opportunity,
      {
        roofSystem: (body.overrides as Record<string, unknown>)?.roofSystem as string || "tpo_60mil",
        includeInsulation: true,
        includeTearOff: true,
      }
    );

    if (body.overrides) {
      Object.assign(proposalData, body.overrides);
    }

    const format = (req.query.format as string) || "pdf";
    if (format === "html") {
      const { html, htmlPath } = await generateProposalHTML(proposalData);
      res.json({
        message: "Proposal generated (HTML)",
        proposal: {
          number: proposalData.proposalNumber,
          total: proposalData.total,
        },
        files: { html: `/output/${path.basename(htmlPath)}` },
        htmlContent: html,
      });
    } else {
      const { pdfPath, htmlPath } = await generateProposalPDF(proposalData);
      res.json({
        message: "Proposal generated",
        proposal: {
          number: proposalData.proposalNumber,
          total: proposalData.total,
          client: proposalData.client.name,
          property: `${proposalData.property.address}, ${proposalData.property.city}`,
        },
        files: {
          pdf: `/output/${path.basename(pdfPath)}`,
          html: `/output/${path.basename(htmlPath)}`,
        },
      });
    }
  } catch (error) {
    console.error("Proposal generation error:", error);
    res.status(500).json({
      error: "Failed to generate proposal",
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

proposalRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const outputDir = path.resolve("output");
    try {
      await fs.access(outputDir);
    } catch {
      res.json({ proposals: [] });
      return;
    }

    const files = await fs.readdir(outputDir);
    const proposals = files
      .filter((f) => f.endsWith(".pdf"))
      .map((f) => ({
        name: f.replace(".pdf", ""),
        pdf: `/output/${f}`,
        html: `/output/${f.replace(".pdf", ".html")}`,
      }));

    res.json({ proposals });
  } catch (error) {
    res.status(500).json({ error: "Failed to list proposals" });
  }
});
