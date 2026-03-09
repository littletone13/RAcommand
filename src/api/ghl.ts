import { apiConfig } from "../config.js";
import { GHLContact, GHLOpportunity } from "../types.js";

async function ghlFetch(path: string, options: RequestInit = {}) {
  const { baseUrl, apiKey, locationId } = apiConfig.ghl;

  const url = new URL(`${baseUrl}${path}`);
  if (!url.searchParams.has("locationId")) {
    url.searchParams.set("locationId", locationId);
  }

  const res = await fetch(url.toString(), {
    ...options,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Version: "2021-07-28",
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(`GHL API error: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

export async function getContact(contactId: string): Promise<GHLContact> {
  const data = await ghlFetch(`/contacts/${contactId}`);
  const c = data.contact || data;

  return {
    id: c.id,
    firstName: c.firstName || c.first_name || "",
    lastName: c.lastName || c.last_name || "",
    email: c.email || "",
    phone: c.phone || "",
    company: c.companyName || c.company || "",
    address: c.address1 || "",
    city: c.city || "",
    state: c.state || "",
    zip: c.postalCode || c.zip || "",
    tags: c.tags || [],
    customFields: extractCustomFields(c.customFields || c.customField || []),
  };
}

export async function searchContacts(
  query: string
): Promise<GHLContact[]> {
  const data = await ghlFetch(
    `/contacts/search?query=${encodeURIComponent(query)}&limit=10`
  );
  return (data.contacts || []).map(
    (c: Record<string, unknown>) =>
      ({
        id: c.id,
        firstName: (c.firstName || c.first_name || "") as string,
        lastName: (c.lastName || c.last_name || "") as string,
        email: (c.email || "") as string,
        phone: (c.phone || "") as string,
        company: (c.companyName || c.company || "") as string,
        address: (c.address1 || "") as string,
        city: (c.city || "") as string,
        state: (c.state || "") as string,
        zip: (c.postalCode || c.zip || "") as string,
        tags: (c.tags || []) as string[],
        customFields: extractCustomFields(
          (c.customFields || c.customField || []) as Array<Record<string, string>>
        ),
      }) as GHLContact
  );
}

export async function getOpportunity(
  opportunityId: string
): Promise<GHLOpportunity> {
  const data = await ghlFetch(`/opportunities/${opportunityId}`);
  const o = data.opportunity || data;

  const contact = o.contact
    ? await getContact(
        typeof o.contact === "string" ? o.contact : o.contact.id
      )
    : ({
        id: "",
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        tags: [],
        customFields: {},
      } as GHLContact);

  return {
    id: o.id,
    name: o.name || "",
    pipelineId: o.pipelineId || "",
    pipelineStageId: o.pipelineStageId || "",
    status: o.status || "",
    monetaryValue: Number(o.monetaryValue || 0),
    contact,
    customFields: extractCustomFields(o.customFields || o.customField || []),
    createdAt: o.createdAt || o.dateAdded || "",
    updatedAt: o.updatedAt || o.dateUpdated || "",
  };
}

export async function getPipelines(): Promise<
  Array<{ id: string; name: string; stages: Array<{ id: string; name: string }> }>
> {
  const data = await ghlFetch("/opportunities/pipelines");
  return (data.pipelines || []).map(
    (p: Record<string, unknown>) => ({
      id: p.id as string,
      name: p.name as string,
      stages: ((p.stages || []) as Array<Record<string, unknown>>).map(
        (s) => ({
          id: s.id as string,
          name: s.name as string,
        })
      ),
    })
  );
}

export async function updateOpportunity(
  opportunityId: string,
  updates: Record<string, unknown>
): Promise<void> {
  await ghlFetch(`/opportunities/${opportunityId}`, {
    method: "PUT",
    body: JSON.stringify(updates),
  });
}

function extractCustomFields(
  fields: Array<Record<string, string>> | Record<string, string>
): Record<string, string> {
  if (Array.isArray(fields)) {
    const result: Record<string, string> = {};
    for (const f of fields) {
      const key = f.key || f.id || f.fieldKey || "";
      const value = f.value || f.field_value || "";
      if (key) result[key] = value;
    }
    return result;
  }
  return fields || {};
}

/** Mock data for development/testing without live API credentials */
export function getMockContact(): GHLContact {
  return {
    id: "mock-contact-001",
    firstName: "James",
    lastName: "Richardson",
    email: "jrichardson@abcproperties.com",
    phone: "(214) 555-0147",
    company: "ABC Property Management",
    address: "1200 Industrial Blvd",
    city: "Dallas",
    state: "TX",
    zip: "75201",
    tags: ["commercial", "property-manager", "repeat-client"],
    customFields: {
      building_type: "Industrial Warehouse",
      roof_type: "TPO",
      last_inspection: "2025-08-15",
    },
  };
}

export function getMockOpportunity(): GHLOpportunity {
  return {
    id: "mock-opp-001",
    name: "ABC Industrial - Full Reroof",
    pipelineId: "pipeline-001",
    pipelineStageId: "stage-estimate",
    status: "open",
    monetaryValue: 142500,
    contact: getMockContact(),
    customFields: {
      property_address: "1200 Industrial Blvd",
      roof_system: "TPO 60mil",
      scope: "Full tear-off and reroof",
    },
    createdAt: "2026-02-15T10:00:00Z",
    updatedAt: "2026-03-01T14:30:00Z",
  };
}
