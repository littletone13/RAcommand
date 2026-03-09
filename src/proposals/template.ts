import { ProposalData } from "../types.js";

function fmt(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function fmtNum(n: number): string {
  return n.toLocaleString("en-US");
}

function fmtPct(n: number): string {
  return (n * 100).toFixed(1) + "%";
}

function fmtDate(d: string): string {
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function renderProposalHTML(data: ProposalData): string {
  const materialRows = data.materials
    .map(
      (m) => `
    <tr>
      <td>${m.description}</td>
      <td class="center">${fmtNum(m.quantity)} ${m.unit}</td>
      <td class="right">${fmt(m.unitCost)}</td>
      <td class="right">${fmt(m.totalCost)}</td>
    </tr>`
    )
    .join("");

  const laborRows = data.laborItems
    .map(
      (l) => `
    <tr>
      <td>${l.description}</td>
      <td class="center">${fmtNum(l.quantity)} ${l.unit}</td>
      <td class="right">${fmt(l.unitCost)}</td>
      <td class="right">${fmt(l.totalCost)}</td>
    </tr>`
    )
    .join("");

  const scopeItems = data.scopeOfWork.map((s) => `<li>${s}</li>`).join("");

  const timelineRows = data.timeline
    .map(
      (t) => `
    <tr>
      <td class="phase">${t.phase}</td>
      <td>${t.description}</td>
      <td class="center">${t.duration}</td>
    </tr>`
    )
    .join("");

  const paymentRows = data.paymentSchedule
    .map(
      (p) => `
    <tr>
      <td>${p.description}</td>
      <td class="center">${p.percentage}%</td>
      <td class="right">${fmt(p.amount)}</td>
      <td>${p.dueEvent}</td>
    </tr>`
    )
    .join("");

  const termsItems = data.termsAndConditions
    .map((t) => `<li>${t}</li>`)
    .join("");

  const exclusionItems = data.exclusions
    .map((e) => `<li>${e}</li>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Proposal ${data.proposalNumber}</title>
<style>
  @page {
    size: letter;
    margin: 0.6in 0.75in;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    font-size: 10pt;
    line-height: 1.5;
    color: #1a1a2e;
  }

  /* Cover Page */
  .cover {
    page-break-after: always;
    display: flex;
    flex-direction: column;
    justify-content: center;
    min-height: 100vh;
    padding: 2in 0;
  }
  .cover-brand {
    border-left: 5px solid #1a3a5c;
    padding-left: 24px;
    margin-bottom: 48px;
  }
  .cover-brand h1 {
    font-size: 28pt;
    font-weight: 800;
    color: #1a3a5c;
    letter-spacing: -0.5px;
    margin-bottom: 4px;
  }
  .cover-brand .tagline {
    font-size: 11pt;
    color: #6b7280;
    font-weight: 400;
  }
  .cover-title {
    font-size: 20pt;
    font-weight: 700;
    color: #1a1a2e;
    margin-bottom: 8px;
  }
  .cover-subtitle {
    font-size: 13pt;
    color: #4b5563;
    margin-bottom: 40px;
  }
  .cover-meta {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 24px;
    margin-top: 32px;
  }
  .cover-meta-block h3 {
    font-size: 8pt;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: #9ca3af;
    margin-bottom: 6px;
  }
  .cover-meta-block p {
    font-size: 10pt;
    color: #374151;
    line-height: 1.6;
  }
  .cover-footer {
    margin-top: auto;
    padding-top: 32px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    font-size: 9pt;
    color: #9ca3af;
  }

  /* Sections */
  .section {
    margin-bottom: 28px;
  }
  .section-header {
    font-size: 14pt;
    font-weight: 700;
    color: #1a3a5c;
    border-bottom: 2px solid #1a3a5c;
    padding-bottom: 6px;
    margin-bottom: 14px;
  }
  .subsection {
    font-size: 11pt;
    font-weight: 600;
    color: #374151;
    margin-bottom: 8px;
    margin-top: 16px;
  }

  /* Property Info Grid */
  .info-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px 32px;
    margin-bottom: 20px;
  }
  .info-item {
    display: flex;
    gap: 8px;
  }
  .info-label {
    font-weight: 600;
    color: #6b7280;
    min-width: 110px;
    font-size: 9pt;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  .info-value {
    color: #1a1a2e;
  }

  /* Roof Stats */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    margin-bottom: 20px;
  }
  .stat-card {
    background: #f0f4f8;
    border-radius: 6px;
    padding: 12px 14px;
    text-align: center;
  }
  .stat-value {
    font-size: 18pt;
    font-weight: 800;
    color: #1a3a5c;
  }
  .stat-label {
    font-size: 8pt;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: #6b7280;
    margin-top: 2px;
  }

  /* Tables */
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 12px;
    font-size: 9.5pt;
  }
  th {
    background: #1a3a5c;
    color: white;
    padding: 8px 10px;
    text-align: left;
    font-weight: 600;
    font-size: 8.5pt;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
  td {
    padding: 7px 10px;
    border-bottom: 1px solid #e5e7eb;
  }
  tr:nth-child(even) td {
    background: #f9fafb;
  }
  .right { text-align: right; }
  .center { text-align: center; }
  .phase { font-weight: 600; color: #1a3a5c; }

  /* Totals */
  .totals-table {
    width: 320px;
    margin-left: auto;
    margin-bottom: 24px;
  }
  .totals-table td {
    padding: 6px 10px;
  }
  .totals-table .total-row td {
    font-size: 13pt;
    font-weight: 800;
    color: #1a3a5c;
    border-top: 2px solid #1a3a5c;
    border-bottom: none;
    padding-top: 10px;
  }

  /* Scope list */
  .scope-list {
    list-style: none;
    counter-reset: scope;
  }
  .scope-list li {
    counter-increment: scope;
    padding: 6px 0 6px 32px;
    position: relative;
    border-bottom: 1px solid #f3f4f6;
  }
  .scope-list li::before {
    content: counter(scope);
    position: absolute;
    left: 0;
    width: 22px;
    height: 22px;
    background: #1a3a5c;
    color: white;
    border-radius: 50%;
    font-size: 8pt;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    top: 6px;
  }

  /* Terms */
  .terms-list {
    padding-left: 20px;
    font-size: 9pt;
    color: #4b5563;
  }
  .terms-list li {
    margin-bottom: 4px;
  }

  /* Signature */
  .signature-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 48px;
    margin-top: 40px;
    page-break-inside: avoid;
  }
  .sig-block {
    border-top: 2px solid #1a1a2e;
    padding-top: 8px;
  }
  .sig-label {
    font-size: 9pt;
    color: #6b7280;
  }
  .sig-line {
    height: 40px;
    border-bottom: 1px solid #9ca3af;
    margin-bottom: 4px;
  }

  /* Page break helper */
  .page-break { page-break-before: always; }

  /* Print */
  @media print {
    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>

<!-- ==================== COVER PAGE ==================== -->
<div class="cover">
  <div class="cover-brand">
    <h1>${data.contractor.companyName}</h1>
    <div class="tagline">Commercial Roofing Solutions</div>
  </div>

  <div class="cover-title">Roofing Proposal</div>
  <div class="cover-subtitle">${data.property.address}, ${data.property.city}, ${data.property.state} ${data.property.zip}</div>

  <div class="cover-meta">
    <div class="cover-meta-block">
      <h3>Prepared For</h3>
      <p>
        <strong>${data.client.name}</strong><br />
        ${data.client.company ? data.client.company + "<br />" : ""}
        ${data.client.address}<br />
        ${data.client.city}, ${data.client.state} ${data.client.zip}<br />
        ${data.client.phone}<br />
        ${data.client.email}
      </p>
    </div>
    <div class="cover-meta-block">
      <h3>Prepared By</h3>
      <p>
        <strong>${data.contractor.contactName || data.contractor.companyName}</strong><br />
        ${data.contractor.companyName}<br />
        ${data.contractor.address ? data.contractor.address + "<br />" : ""}
        ${data.contractor.phone ? data.contractor.phone + "<br />" : ""}
        ${data.contractor.email ? data.contractor.email + "<br />" : ""}
        ${data.contractor.licenseNumber ? "License: " + data.contractor.licenseNumber : ""}
      </p>
    </div>
  </div>

  <div class="cover-footer">
    <span>Proposal #${data.proposalNumber}</span>
    <span>Date: ${fmtDate(data.date)}</span>
    <span>Valid through: ${fmtDate(data.validUntil)}</span>
  </div>
</div>

<!-- ==================== PROPERTY & ROOF DETAILS ==================== -->
<div class="section">
  <div class="section-header">Property Information</div>
  <div class="info-grid">
    <div class="info-item"><span class="info-label">Address</span><span class="info-value">${data.property.address}</span></div>
    <div class="info-item"><span class="info-label">Building Type</span><span class="info-value">${data.property.buildingType}</span></div>
    <div class="info-item"><span class="info-label">City / State</span><span class="info-value">${data.property.city}, ${data.property.state} ${data.property.zip}</span></div>
    <div class="info-item"><span class="info-label">Stories</span><span class="info-value">${data.property.stories}</span></div>
  </div>
</div>

<div class="section">
  <div class="section-header">Roof Measurements</div>
  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-value">${fmtNum(data.roofDetails.totalSquares)}</div>
      <div class="stat-label">Total Squares</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${fmtNum(data.roofDetails.roofArea)}</div>
      <div class="stat-label">Sq Ft Total Area</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${data.roofDetails.facetCount}</div>
      <div class="stat-label">Roof Facets</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">${data.roofDetails.wasteFactor}%</div>
      <div class="stat-label">Waste Factor</div>
    </div>
  </div>
  <div class="info-grid">
    <div class="info-item"><span class="info-label">Predominant Pitch</span><span class="info-value">${data.roofDetails.predominantPitch}</span></div>
    <div class="info-item"><span class="info-label">Ridge Length</span><span class="info-value">${fmtNum(data.roofDetails.ridgeLength)} lin ft</span></div>
    <div class="info-item"><span class="info-label">Eave Length</span><span class="info-value">${fmtNum(data.roofDetails.eaveLength)} lin ft</span></div>
    <div class="info-item"><span class="info-label">Valley Length</span><span class="info-value">${fmtNum(data.roofDetails.valleyLength)} lin ft</span></div>
  </div>
</div>

<!-- ==================== SCOPE OF WORK ==================== -->
<div class="section">
  <div class="section-header">Scope of Work</div>
  <ol class="scope-list">
    ${scopeItems}
  </ol>
</div>

<!-- ==================== MATERIALS & LABOR ==================== -->
<div class="page-break"></div>
<div class="section">
  <div class="section-header">Materials</div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th class="center">Quantity</th>
        <th class="right">Unit Cost</th>
        <th class="right">Total</th>
      </tr>
    </thead>
    <tbody>
      ${materialRows}
    </tbody>
  </table>
</div>

<div class="section">
  <div class="section-header">Labor & Equipment</div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th class="center">Quantity</th>
        <th class="right">Unit Cost</th>
        <th class="right">Total</th>
      </tr>
    </thead>
    <tbody>
      ${laborRows}
    </tbody>
  </table>
</div>

<div class="section">
  <table class="totals-table">
    <tr><td>Materials Subtotal</td><td class="right">${fmt(data.subtotalMaterials)}</td></tr>
    <tr><td>Labor & Equipment</td><td class="right">${fmt(data.subtotalLabor)}</td></tr>
    <tr><td>Subtotal (incl. margin)</td><td class="right">${fmt(data.subtotal)}</td></tr>
    <tr><td>Sales Tax (${fmtPct(data.taxRate)})</td><td class="right">${fmt(data.tax)}</td></tr>
    <tr class="total-row"><td>Total</td><td class="right">${fmt(data.total)}</td></tr>
  </table>
</div>

<!-- ==================== TIMELINE ==================== -->
<div class="section">
  <div class="section-header">Project Timeline</div>
  <table>
    <thead>
      <tr>
        <th>Phase</th>
        <th>Description</th>
        <th class="center">Duration</th>
      </tr>
    </thead>
    <tbody>
      ${timelineRows}
    </tbody>
  </table>
</div>

<!-- ==================== PAYMENT SCHEDULE ==================== -->
<div class="section">
  <div class="section-header">Payment Schedule</div>
  <table>
    <thead>
      <tr>
        <th>Milestone</th>
        <th class="center">Percentage</th>
        <th class="right">Amount</th>
        <th>Due Upon</th>
      </tr>
    </thead>
    <tbody>
      ${paymentRows}
    </tbody>
  </table>
</div>

<!-- ==================== WARRANTY & TERMS ==================== -->
<div class="page-break"></div>
<div class="section">
  <div class="section-header">Warranty</div>
  <p>${data.warrantyTerms}</p>
</div>

<div class="section">
  <div class="section-header">Terms & Conditions</div>
  <ol class="terms-list">
    ${termsItems}
  </ol>
</div>

<div class="section">
  <div class="section-header">Exclusions</div>
  <ul class="terms-list">
    ${exclusionItems}
  </ul>
</div>

${data.notes ? `<div class="section"><div class="section-header">Notes</div><p>${data.notes}</p></div>` : ""}

<!-- ==================== SIGNATURES ==================== -->
<div class="section">
  <div class="section-header">Authorization</div>
  <p style="margin-bottom: 8px; font-size: 9.5pt; color: #4b5563;">
    By signing below, both parties agree to the scope, terms, and pricing outlined in this proposal.
  </p>
  <div class="signature-grid">
    <div>
      <div class="sig-line"></div>
      <div class="sig-block">
        <div class="sig-label">Property Owner / Authorized Representative</div>
        <div class="sig-line" style="width: 60%; margin-top: 16px;"></div>
        <div class="sig-label">Date</div>
      </div>
    </div>
    <div>
      <div class="sig-line"></div>
      <div class="sig-block">
        <div class="sig-label">${data.contractor.companyName} — Contractor</div>
        <div class="sig-line" style="width: 60%; margin-top: 16px;"></div>
        <div class="sig-label">Date</div>
      </div>
    </div>
  </div>
</div>

</body>
</html>`;
}
