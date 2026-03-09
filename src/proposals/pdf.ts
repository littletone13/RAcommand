import puppeteer from "puppeteer";
import { ProposalData } from "../types.js";
import { renderProposalHTML } from "./template.js";
import path from "path";
import fs from "fs/promises";

const OUTPUT_DIR = path.resolve("output");

async function ensureOutputDir() {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
}

export async function generateProposalPDF(
  data: ProposalData
): Promise<{ pdfPath: string; htmlPath: string }> {
  await ensureOutputDir();

  const html = renderProposalHTML(data);

  const htmlPath = path.join(OUTPUT_DIR, `${data.proposalNumber}.html`);
  await fs.writeFile(htmlPath, html, "utf-8");

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const pdfPath = path.join(OUTPUT_DIR, `${data.proposalNumber}.pdf`);
    await page.pdf({
      path: pdfPath,
      format: "Letter",
      printBackground: true,
      margin: { top: "0.6in", right: "0.75in", bottom: "0.6in", left: "0.75in" },
      displayHeaderFooter: true,
      headerTemplate: `<div></div>`,
      footerTemplate: `
        <div style="font-size: 8pt; color: #9ca3af; width: 100%; padding: 0 0.75in; display: flex; justify-content: space-between;">
          <span>${data.contractor.companyName} — Proposal ${data.proposalNumber}</span>
          <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
        </div>`,
    });

    return { pdfPath, htmlPath };
  } finally {
    await browser.close();
  }
}

export async function generateProposalHTML(
  data: ProposalData
): Promise<{ html: string; htmlPath: string }> {
  await ensureOutputDir();

  const html = renderProposalHTML(data);
  const htmlPath = path.join(OUTPUT_DIR, `${data.proposalNumber}.html`);
  await fs.writeFile(htmlPath, html, "utf-8");

  return { html, htmlPath };
}
