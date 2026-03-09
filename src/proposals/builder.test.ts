import { describe, it, expect } from "vitest";
import { buildProposal } from "./builder.js";
import { getMockMeasurement } from "../api/eagleview.js";
import { getMockContact, getMockOpportunity } from "../api/ghl.js";

describe("Proposal Builder", () => {
  const measurement = getMockMeasurement();
  const contact = getMockContact();
  const opportunity = getMockOpportunity();

  it("builds a complete proposal from measurement + contact data", () => {
    const proposal = buildProposal(measurement, contact);

    expect(proposal.proposalNumber).toMatch(/^RA-\d{4}-[A-Z0-9]{6}$/);
    expect(proposal.client.name).toBe("James Richardson");
    expect(proposal.client.company).toBe("ABC Property Management");
    expect(proposal.property.address).toBe("1200 Industrial Blvd");
    expect(proposal.roofDetails.totalSquares).toBe(185.4);
    expect(proposal.roofDetails.roofArea).toBe(18540);
    expect(proposal.total).toBeGreaterThan(0);
    expect(proposal.materials.length).toBeGreaterThan(0);
    expect(proposal.laborItems.length).toBeGreaterThan(0);
    expect(proposal.scopeOfWork.length).toBeGreaterThan(5);
    expect(proposal.timeline.length).toBeGreaterThan(0);
    expect(proposal.paymentSchedule.length).toBe(4);
    expect(proposal.termsAndConditions.length).toBeGreaterThan(0);
    expect(proposal.exclusions.length).toBeGreaterThan(0);
  });

  it("includes opportunity reference when provided", () => {
    const proposal = buildProposal(measurement, contact, opportunity);
    expect(proposal.notes).toContain("ABC Industrial - Full Reroof");
  });

  it("calculates totals correctly", () => {
    const proposal = buildProposal(measurement, contact);

    const materialSum = proposal.materials.reduce(
      (s, m) => s + m.totalCost,
      0
    );
    const laborSum = proposal.laborItems.reduce(
      (s, l) => s + l.totalCost,
      0
    );

    expect(proposal.subtotalMaterials).toBe(Math.round(materialSum));
    expect(proposal.subtotalLabor).toBe(Math.round(laborSum));
    expect(proposal.subtotal).toBeGreaterThan(
      proposal.subtotalMaterials + proposal.subtotalLabor
    );
    expect(proposal.total).toBe(proposal.subtotal + proposal.tax);
  });

  it("payment schedule sums to total", () => {
    const proposal = buildProposal(measurement, contact);
    const paymentSum = proposal.paymentSchedule.reduce(
      (s, p) => s + p.amount,
      0
    );
    expect(Math.abs(paymentSum - proposal.total)).toBeLessThan(5);
  });

  it("generates scope with tear-off when included", () => {
    const proposal = buildProposal(measurement, contact, undefined, {
      includeTearOff: true,
    });
    expect(
      proposal.scopeOfWork.some((s) =>
        s.toLowerCase().includes("remove") || s.toLowerCase().includes("tear-off")
      )
    ).toBe(true);
    expect(
      proposal.materials.some((m) =>
        m.description.toLowerCase().includes("tear-off") ||
        m.description.toLowerCase().includes("disposal")
      )
    ).toBe(true);
  });

  it("excludes tear-off when not included", () => {
    const proposal = buildProposal(measurement, contact, undefined, {
      includeTearOff: false,
    });
    expect(
      proposal.scopeOfWork.some((s) => s.toLowerCase().includes("tear-off"))
    ).toBe(false);
  });

  it("uses correct roof system in scope", () => {
    const tpo = buildProposal(measurement, contact, undefined, {
      roofSystem: "tpo_80mil",
    });
    expect(
      tpo.scopeOfWork.some((s) => s.includes("TPO") && s.includes("80mil"))
    ).toBe(true);

    const epdm = buildProposal(measurement, contact, undefined, {
      roofSystem: "epdm_60mil",
    });
    expect(epdm.scopeOfWork.some((s) => s.includes("EPDM"))).toBe(true);
  });

  it("sets valid-until date based on config", () => {
    const proposal = buildProposal(measurement, contact);
    const date = new Date(proposal.date);
    const validUntil = new Date(proposal.validUntil);
    const diffDays = Math.round(
      (validUntil.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    );
    expect(diffDays).toBe(30);
  });
});
