import { describe, it, expect } from "vitest";
import { renderProposalHTML } from "./template.js";
import { buildProposal } from "./builder.js";
import { getMockMeasurement } from "../api/eagleview.js";
import { getMockContact } from "../api/ghl.js";

describe("Proposal Template", () => {
  const measurement = getMockMeasurement();
  const contact = getMockContact();
  const proposal = buildProposal(measurement, contact);

  it("renders valid HTML", () => {
    const html = renderProposalHTML(proposal);

    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("</html>");
    expect(html).toContain(proposal.proposalNumber);
  });

  it("includes client information", () => {
    const html = renderProposalHTML(proposal);

    expect(html).toContain("James Richardson");
    expect(html).toContain("ABC Property Management");
    expect(html).toContain("jrichardson@abcproperties.com");
  });

  it("includes property details", () => {
    const html = renderProposalHTML(proposal);

    expect(html).toContain("1200 Industrial Blvd");
    expect(html).toContain("Dallas");
    expect(html).toContain("185.4");
    expect(html).toContain("18,540");
  });

  it("includes all proposal sections", () => {
    const html = renderProposalHTML(proposal);

    expect(html).toContain("Property Information");
    expect(html).toContain("Roof Measurements");
    expect(html).toContain("Scope of Work");
    expect(html).toContain("Materials");
    expect(html).toContain("Labor");
    expect(html).toContain("Project Timeline");
    expect(html).toContain("Payment Schedule");
    expect(html).toContain("Warranty");
    expect(html).toContain("Terms");
    expect(html).toContain("Exclusions");
    expect(html).toContain("Authorization");
  });

  it("includes contractor info", () => {
    const html = renderProposalHTML(proposal);
    expect(html).toContain("R&A Contracting");
  });

  it("includes signature blocks", () => {
    const html = renderProposalHTML(proposal);
    expect(html).toContain("Property Owner / Authorized Representative");
    expect(html).toContain("Contractor");
  });
});
