import { v4 as uuidv4 } from "uuid";
import {
  ProposalData,
  RoofMeasurement,
  GHLContact,
  GHLOpportunity,
  MaterialLineItem,
  PaymentMilestone,
  TimelineMilestone,
} from "../types.js";
import { contractorDefaults, proposalDefaults } from "../config.js";

const COMMERCIAL_MATERIALS: Record<
  string,
  { description: string; unit: string; unitCost: number; category: string }
> = {
  tpo_60mil: {
    description: 'TPO Membrane - 60mil, white, 10\' rolls',
    unit: "sq ft",
    unitCost: 1.85,
    category: "Membrane",
  },
  tpo_80mil: {
    description: 'TPO Membrane - 80mil, white, 10\' rolls',
    unit: "sq ft",
    unitCost: 2.35,
    category: "Membrane",
  },
  epdm_60mil: {
    description: "EPDM Rubber Membrane - 60mil, black",
    unit: "sq ft",
    unitCost: 1.65,
    category: "Membrane",
  },
  iso_insulation: {
    description: 'Polyiso Insulation Board - 2.5" (R-15)',
    unit: "sq ft",
    unitCost: 1.45,
    category: "Insulation",
  },
  coverboard: {
    description: 'DensDeck Prime Coverboard - 1/4"',
    unit: "sq ft",
    unitCost: 0.85,
    category: "Insulation",
  },
  edge_metal: {
    description: "Prefinished Edge Metal - 24ga",
    unit: "lin ft",
    unitCost: 8.5,
    category: "Metal & Flashing",
  },
  coping_metal: {
    description: "Coping Cap Metal - 24ga prefinished",
    unit: "lin ft",
    unitCost: 14.0,
    category: "Metal & Flashing",
  },
  pipe_boots: {
    description: "TPO Pipe Boot Flashing",
    unit: "each",
    unitCost: 45.0,
    category: "Metal & Flashing",
  },
  adhesive: {
    description: "Bonding Adhesive - low-VOC",
    unit: "gal",
    unitCost: 32.0,
    category: "Adhesives & Fasteners",
  },
  fasteners: {
    description: "Insulation Fasteners & Plates",
    unit: "box (500ct)",
    unitCost: 125.0,
    category: "Adhesives & Fasteners",
  },
  sealant: {
    description: "Lap Sealant - compatible w/ TPO",
    unit: "tube",
    unitCost: 12.0,
    category: "Adhesives & Fasteners",
  },
  tearoff_disposal: {
    description: "Tear-off & Disposal - existing roof system",
    unit: "sq ft",
    unitCost: 0.75,
    category: "Demolition",
  },
};

export function buildProposal(
  measurement: RoofMeasurement,
  contact: GHLContact,
  opportunity?: GHLOpportunity,
  options: {
    roofSystem?: string;
    includeInsulation?: boolean;
    includeTearOff?: boolean;
    laborRate?: number;
    margin?: number;
  } = {}
): ProposalData {
  const {
    roofSystem = "tpo_60mil",
    includeInsulation = true,
    includeTearOff = true,
    laborRate = 4.25,
    margin = 1.25,
  } = options;

  const proposalNumber = `RA-${new Date().getFullYear()}-${uuidv4().slice(0, 6).toUpperCase()}`;
  const today = new Date();
  const validUntil = new Date(today);
  validUntil.setDate(validUntil.getDate() + proposalDefaults.validityDays);

  const roofAreaWithWaste =
    measurement.roofArea * (1 + measurement.wasteFactor / 100);

  const materials = buildMaterialsList(measurement, roofAreaWithWaste, {
    roofSystem,
    includeInsulation,
    includeTearOff,
  });

  const laborItems = buildLaborItems(measurement, roofAreaWithWaste, laborRate);

  const subtotalMaterials = materials.reduce((sum, m) => sum + m.totalCost, 0);
  const subtotalLabor = laborItems.reduce((sum, l) => sum + l.totalCost, 0);
  const subtotal = (subtotalMaterials + subtotalLabor) * margin;
  const tax = subtotalMaterials * proposalDefaults.taxRate;
  const total = subtotal + tax;

  const paymentSchedule: PaymentMilestone[] =
    proposalDefaults.paymentSchedule.map((ps) => ({
      ...ps,
      amount: Math.round((total * ps.percentage) / 100),
    }));

  const timeline = buildTimeline(measurement);

  const scopeOfWork = buildScopeOfWork(measurement, {
    roofSystem,
    includeInsulation,
    includeTearOff,
  });

  return {
    proposalNumber,
    date: today.toISOString().split("T")[0],
    validUntil: validUntil.toISOString().split("T")[0],
    client: {
      name: `${contact.firstName} ${contact.lastName}`.trim(),
      company: contact.company,
      email: contact.email,
      phone: contact.phone,
      address: contact.address || measurement.address,
      city: contact.city || measurement.city,
      state: contact.state || measurement.state,
      zip: contact.zip || measurement.zip,
    },
    contractor: { ...contractorDefaults },
    property: {
      address: measurement.address,
      city: measurement.city,
      state: measurement.state,
      zip: measurement.zip,
      buildingType:
        contact.customFields?.building_type || "Commercial",
      stories: measurement.stories,
    },
    roofDetails: {
      totalSquares: measurement.totalSquares,
      predominantPitch: measurement.predominantPitch,
      facetCount: measurement.facetCount,
      wasteFactor: measurement.wasteFactor,
      roofArea: measurement.roofArea,
      ridgeLength: measurement.ridgeLength,
      hipLength: measurement.hipLength,
      valleyLength: measurement.valleyLength,
      eaveLength: measurement.eaveLength,
    },
    scopeOfWork,
    materials,
    laborItems,
    subtotalMaterials: Math.round(subtotalMaterials),
    subtotalLabor: Math.round(subtotalLabor),
    subtotal: Math.round(subtotal),
    tax: Math.round(tax),
    taxRate: proposalDefaults.taxRate,
    total: Math.round(total),
    paymentSchedule,
    timeline,
    warrantyTerms: proposalDefaults.warrantyTerms,
    termsAndConditions: [
      "This proposal is valid for " + proposalDefaults.validityDays + " days from the date of issue.",
      "All work will be performed in accordance with local building codes and manufacturer specifications.",
      "Contractor will obtain all necessary permits. Permit costs are included unless otherwise noted.",
      "Property owner is responsible for clearing roof access and removing any rooftop equipment not included in scope.",
      "Work schedule is weather-dependent. Contractor is not liable for delays due to inclement weather.",
      "Any changes to the scope of work must be documented in a written change order signed by both parties.",
      "Contractor maintains general liability insurance, workers' compensation, and commercial auto coverage.",
      "Final payment is due within 15 business days of project completion and final walkthrough.",
    ],
    exclusions: [
      "Structural repairs to decking or framing (if discovered, will be quoted separately)",
      "Removal or replacement of rooftop HVAC equipment",
      "Interior damage repairs",
      "Hazardous material abatement (asbestos, lead)",
      "Landscaping or exterior restoration beyond immediate work area",
    ],
    notes: opportunity
      ? `Reference: ${opportunity.name} (Opportunity #${opportunity.id})`
      : undefined,
  };
}

function buildMaterialsList(
  measurement: RoofMeasurement,
  areaWithWaste: number,
  options: {
    roofSystem: string;
    includeInsulation: boolean;
    includeTearOff: boolean;
  }
): MaterialLineItem[] {
  const items: MaterialLineItem[] = [];
  const mat = COMMERCIAL_MATERIALS;

  if (options.includeTearOff && mat.tearoff_disposal) {
    items.push(lineItem(mat.tearoff_disposal, measurement.roofArea));
  }

  const membrane = mat[options.roofSystem] || mat.tpo_60mil;
  items.push(lineItem(membrane, areaWithWaste));

  if (options.includeInsulation) {
    items.push(lineItem(mat.iso_insulation, areaWithWaste));
    items.push(lineItem(mat.coverboard, areaWithWaste));
  }

  const perimeterLength = measurement.eaveLength + measurement.rakeLength;
  if (perimeterLength > 0) {
    items.push(lineItem(mat.edge_metal, perimeterLength));
  }

  if (measurement.flashingLength > 0) {
    items.push(lineItem(mat.coping_metal, measurement.flashingLength));
  }

  const pipeBootCount = Math.max(4, Math.ceil(measurement.roofArea / 2500));
  items.push(lineItem(mat.pipe_boots, pipeBootCount));

  const adhesiveGallons = Math.ceil(areaWithWaste / 100);
  items.push(lineItem(mat.adhesive, adhesiveGallons));

  const fastenerBoxes = Math.ceil(areaWithWaste / 500);
  items.push(lineItem(mat.fasteners, fastenerBoxes));

  const sealantTubes = Math.ceil(perimeterLength / 20) + pipeBootCount;
  items.push(lineItem(mat.sealant, sealantTubes));

  return items;
}

function buildLaborItems(
  measurement: RoofMeasurement,
  _areaWithWaste: number,
  laborRate: number
): MaterialLineItem[] {
  return [
    {
      category: "Labor",
      description: "Roof installation labor - crew",
      quantity: measurement.roofArea,
      unit: "sq ft",
      unitCost: laborRate,
      totalCost: Math.round(measurement.roofArea * laborRate),
    },
    {
      category: "Labor",
      description: "Project supervision & quality control",
      quantity: Math.ceil(measurement.totalSquares / 25),
      unit: "days",
      unitCost: 850,
      totalCost: Math.round(Math.ceil(measurement.totalSquares / 25) * 850),
    },
    {
      category: "Equipment",
      description: "Crane / material hoist rental",
      quantity: Math.ceil(measurement.totalSquares / 50),
      unit: "days",
      unitCost: 1200,
      totalCost: Math.round(Math.ceil(measurement.totalSquares / 50) * 1200),
    },
    {
      category: "Equipment",
      description: "Dumpster rental & haul-off",
      quantity: Math.ceil(measurement.totalSquares / 30),
      unit: "loads",
      unitCost: 650,
      totalCost: Math.round(Math.ceil(measurement.totalSquares / 30) * 650),
    },
  ];
}

function buildScopeOfWork(
  measurement: RoofMeasurement,
  options: {
    roofSystem: string;
    includeInsulation: boolean;
    includeTearOff: boolean;
  }
): string[] {
  const scope: string[] = [];

  if (options.includeTearOff) {
    scope.push(
      `Remove and dispose of existing roof system down to structural deck (approx. ${measurement.roofArea.toLocaleString()} sq ft)`
    );
    scope.push("Inspect structural deck for damage; report findings to owner");
  }

  if (options.includeInsulation) {
    scope.push(
      'Mechanically fasten 2.5" polyiso insulation board (R-15) to structural deck'
    );
    scope.push(
      'Install 1/4" DensDeck Prime coverboard over insulation layer'
    );
  }

  const systemName =
    options.roofSystem.includes("tpo") ? "TPO" :
    options.roofSystem.includes("epdm") ? "EPDM" : "Single-ply membrane";
  const thickness = options.roofSystem.includes("80") ? "80mil" : "60mil";

  scope.push(
    `Install ${systemName} ${thickness} membrane system, fully adhered, per manufacturer specifications`
  );
  scope.push("Heat-weld all membrane seams and detail areas");
  scope.push(
    `Install new prefinished edge metal at all perimeter conditions (approx. ${(measurement.eaveLength + measurement.rakeLength).toLocaleString()} lin ft)`
  );
  scope.push(
    "Flash all penetrations, curbs, and transitions with compatible membrane and sealant"
  );
  scope.push(
    "Install new pipe boots at all pipe penetrations"
  );
  scope.push(
    "Perform final clean-up, debris removal, and magnetic nail sweep of work area and surrounding ground"
  );
  scope.push(
    "Coordinate manufacturer inspection for warranty issuance"
  );

  return scope;
}

function buildTimeline(measurement: RoofMeasurement): TimelineMilestone[] {
  const productionDays = Math.max(5, Math.ceil(measurement.totalSquares / 20));

  return [
    {
      phase: "Pre-Construction",
      description:
        "Permit acquisition, material ordering, and pre-job meeting",
      duration: "1-2 weeks",
    },
    {
      phase: "Mobilization",
      description:
        "Equipment delivery, safety setup, and material staging",
      duration: "1 day",
    },
    {
      phase: "Tear-Off & Deck Prep",
      description:
        "Remove existing system, inspect/repair deck, prepare substrate",
      duration: `${Math.ceil(productionDays * 0.3)} days`,
    },
    {
      phase: "Installation",
      description:
        "Insulation, coverboard, membrane, and metal installation",
      duration: `${Math.ceil(productionDays * 0.6)} days`,
    },
    {
      phase: "Detail & Completion",
      description:
        "Penetration flashing, sealant, clean-up, and final inspection",
      duration: `${Math.ceil(productionDays * 0.1) + 1} days`,
    },
    {
      phase: "Warranty",
      description:
        "Manufacturer inspection and warranty documentation",
      duration: "2-4 weeks after completion",
    },
  ];
}

function lineItem(
  mat: { description: string; unit: string; unitCost: number; category: string },
  quantity: number
): MaterialLineItem {
  const qty = Math.ceil(quantity);
  return {
    category: mat.category,
    description: mat.description,
    quantity: qty,
    unit: mat.unit,
    unitCost: mat.unitCost,
    totalCost: Math.round(qty * mat.unitCost),
  };
}
