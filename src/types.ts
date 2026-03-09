export interface RoofMeasurement {
  orderId: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  totalSquares: number;
  predominantPitch: string;
  pitchBreakdown: PitchSegment[];
  facetCount: number;
  wasteFactor: number;
  ridgeLength: number;
  hipLength: number;
  valleyLength: number;
  rakeLength: number;
  eaveLength: number;
  flashingLength: number;
  dripEdgeLength: number;
  roofArea: number;
  stories: number;
  structureCount: number;
  reportDate: string;
  imageUrl?: string;
}

export interface PitchSegment {
  pitch: string;
  percentage: number;
  area: number;
}

export interface GHLContact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  tags: string[];
  customFields: Record<string, string>;
}

export interface GHLOpportunity {
  id: string;
  name: string;
  pipelineId: string;
  pipelineStageId: string;
  status: string;
  monetaryValue: number;
  contact: GHLContact;
  customFields: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface AsanaProject {
  gid: string;
  name: string;
  notes: string;
  status: string;
  dueDate?: string;
  customFields: Record<string, string>;
  tasks: AsanaTask[];
}

export interface AsanaTask {
  gid: string;
  name: string;
  completed: boolean;
  dueDate?: string;
  assignee?: string;
  notes?: string;
}

export interface MaterialLineItem {
  category: string;
  description: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
}

export interface ProposalData {
  proposalNumber: string;
  date: string;
  validUntil: string;
  client: {
    name: string;
    company?: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    zip: string;
  };
  contractor: {
    companyName: string;
    contactName: string;
    phone: string;
    email: string;
    address: string;
    licenseNumber: string;
    logo?: string;
  };
  property: {
    address: string;
    city: string;
    state: string;
    zip: string;
    buildingType: string;
    stories: number;
  };
  roofDetails: {
    totalSquares: number;
    predominantPitch: string;
    facetCount: number;
    wasteFactor: number;
    roofArea: number;
    ridgeLength: number;
    hipLength: number;
    valleyLength: number;
    eaveLength: number;
  };
  scopeOfWork: string[];
  materials: MaterialLineItem[];
  laborItems: MaterialLineItem[];
  subtotalMaterials: number;
  subtotalLabor: number;
  subtotal: number;
  tax: number;
  taxRate: number;
  total: number;
  paymentSchedule: PaymentMilestone[];
  timeline: TimelineMilestone[];
  warrantyTerms: string;
  termsAndConditions: string[];
  exclusions: string[];
  notes?: string;
}

export interface PaymentMilestone {
  description: string;
  percentage: number;
  amount: number;
  dueEvent: string;
}

export interface TimelineMilestone {
  phase: string;
  description: string;
  duration: string;
}

export interface ProposalGenerationRequest {
  opportunityId?: string;
  contactId?: string;
  eagleviewOrderId?: string;
  propertyAddress?: string;
  overrides?: Partial<ProposalData>;
}

export interface ApiConfig {
  eagleview: {
    baseUrl: string;
    clientId: string;
    clientSecret: string;
    username: string;
    password: string;
  };
  ghl: {
    baseUrl: string;
    apiKey: string;
    locationId: string;
  };
  asana: {
    baseUrl: string;
    accessToken: string;
    workspaceId: string;
  };
}
