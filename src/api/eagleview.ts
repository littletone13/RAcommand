import { apiConfig } from "../config.js";
import { RoofMeasurement, PitchSegment } from "../types.js";

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    return cachedToken.token;
  }

  const { baseUrl, clientId, clientSecret, username, password } =
    apiConfig.eagleview;

  const res = await fetch(`${baseUrl}/Token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "password",
      username,
      password,
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!res.ok) {
    throw new Error(`EagleView auth failed: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in - 60) * 1000,
  };
  return cachedToken.token;
}

async function eagleviewFetch(path: string, options: RequestInit = {}) {
  const token = await getAccessToken();
  const { baseUrl } = apiConfig.eagleview;

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(
      `EagleView API error: ${res.status} ${await res.text()}`
    );
  }
  return res.json();
}

export async function placeOrder(
  address: string,
  city: string,
  state: string,
  zip: string,
  productType: string = "BidPerfect"
): Promise<{ orderId: string }> {
  const data = await eagleviewFetch("/v2/Order/Place", {
    method: "POST",
    body: JSON.stringify({
      Address: address,
      City: city,
      State: state,
      Zip: zip,
      ProductType: productType,
      DeliveryMethod: "API",
    }),
  });
  return { orderId: data.ReportId?.toString() || data.OrderId?.toString() };
}

export async function getOrderStatus(
  orderId: string
): Promise<{ status: string; isComplete: boolean }> {
  const data = await eagleviewFetch(`/v2/Order/Status?ReportId=${orderId}`);
  return {
    status: data.Status || data.OrderStatus,
    isComplete:
      (data.Status || data.OrderStatus)?.toLowerCase() === "delivered",
  };
}

export async function getReport(orderId: string): Promise<RoofMeasurement> {
  const data = await eagleviewFetch(
    `/v2/Report/Retrieve?ReportId=${orderId}&Format=JSON`
  );

  const roof = data.RoofReport || data;

  const pitchBreakdown: PitchSegment[] = (
    roof.PitchBreakdown ||
    roof.Pitches ||
    []
  ).map((p: Record<string, unknown>) => ({
    pitch: p.Pitch?.toString() || p.pitch?.toString() || "0/12",
    percentage: Number(p.Percentage || p.percentage || 0),
    area: Number(p.Area || p.area || 0),
  }));

  return {
    orderId,
    address: roof.Address || "",
    city: roof.City || "",
    state: roof.State || "",
    zip: roof.Zip || "",
    totalSquares: Number(roof.TotalSquares || roof.Squares || 0),
    predominantPitch: roof.PredominantPitch || pitchBreakdown[0]?.pitch || "0/12",
    pitchBreakdown,
    facetCount: Number(roof.FacetCount || roof.Facets || 0),
    wasteFactor: Number(roof.WasteFactor || roof.SuggestedWaste || 10),
    ridgeLength: Number(roof.RidgeLength || roof.Ridge || 0),
    hipLength: Number(roof.HipLength || roof.Hip || 0),
    valleyLength: Number(roof.ValleyLength || roof.Valley || 0),
    rakeLength: Number(roof.RakeLength || roof.Rake || 0),
    eaveLength: Number(roof.EaveLength || roof.Eave || 0),
    flashingLength: Number(roof.FlashingLength || roof.Flashing || 0),
    dripEdgeLength: Number(roof.DripEdgeLength || roof.DripEdge || 0),
    roofArea: Number(roof.TotalArea || roof.RoofArea || 0),
    stories: Number(roof.Stories || 1),
    structureCount: Number(roof.StructureCount || 1),
    reportDate: roof.ReportDate || new Date().toISOString(),
    imageUrl: roof.ImageUrl || roof.AerialImage || undefined,
  };
}

/** Mock data for development/testing without live API credentials */
export function getMockMeasurement(address?: string): RoofMeasurement {
  return {
    orderId: "MOCK-001",
    address: address || "1200 Industrial Blvd",
    city: "Dallas",
    state: "TX",
    zip: "75201",
    totalSquares: 185.4,
    predominantPitch: "1/4:12",
    pitchBreakdown: [
      { pitch: "1/4:12", percentage: 82, area: 15200 },
      { pitch: "2:12", percentage: 18, area: 3340 },
    ],
    facetCount: 6,
    wasteFactor: 8,
    ridgeLength: 320,
    hipLength: 0,
    valleyLength: 45,
    rakeLength: 280,
    eaveLength: 640,
    flashingLength: 185,
    dripEdgeLength: 920,
    roofArea: 18540,
    stories: 1,
    structureCount: 1,
    reportDate: new Date().toISOString(),
  };
}
