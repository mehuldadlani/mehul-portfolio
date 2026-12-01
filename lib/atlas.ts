/* ------------------------------------------------------------------
   Dot-matrix map of India for the "Right now" panel. No map library
   and no asset: a coarse outline (lon, lat), a point-in-polygon test
   and a grid, all run on the server. Accurate to about one dot.
------------------------------------------------------------------ */

type LonLat = readonly [number, number];

/* Outline as drawn on Survey of India maps, clockwise from Kutch. */
const INDIA: LonLat[] = [
  [68.5, 23.9], [71.0, 24.4], [70.0, 25.7], [69.5, 27.0], [70.6, 28.0], [73.0, 29.9],
  [74.5, 31.0], [74.6, 32.5], [73.0, 34.5], [73.5, 36.9], [77.8, 35.5], [80.2, 35.5],
  [79.5, 32.5], [78.9, 31.2], [81.0, 30.2], [80.1, 28.8], [83.3, 27.4], [85.8, 26.6],
  [88.1, 26.4], [88.1, 27.9], [88.9, 27.3], [89.8, 26.7], [92.1, 26.9], [91.7, 27.8],
  [94.5, 29.2], [96.2, 29.4], [97.3, 28.2], [97.1, 27.1], [95.2, 26.6], [94.6, 25.0],
  [94.1, 23.9], [93.3, 24.0], [93.4, 22.2], [92.6, 21.9], [92.3, 23.7], [91.2, 23.6],
  [92.2, 24.9], [90.4, 25.2], [89.8, 25.3], [89.8, 26.0], [88.8, 26.3], [88.4, 25.6],
  [88.1, 24.9], [88.8, 24.2], [88.7, 23.2], [89.0, 22.2], [88.9, 21.6], [87.2, 21.5],
  [86.4, 20.0], [85.1, 19.5], [84.1, 18.3], [82.3, 17.0], [81.3, 16.3], [80.3, 15.7],
  [80.1, 14.0], [80.3, 13.2], [79.8, 11.5], [79.9, 10.3], [79.0, 9.3], [78.2, 8.9],
  [77.5, 8.1], [76.6, 8.9], [76.2, 10.0], [75.6, 11.7], [74.8, 13.0], [74.4, 14.6],
  [73.5, 16.0], [73.0, 17.5], [72.8, 19.0], [72.7, 20.5], [72.9, 21.7], [72.6, 22.3],
  [72.1, 21.2], [71.0, 20.7], [70.0, 21.0], [69.0, 22.3], [69.7, 22.5], [70.3, 23.0],
  [68.7, 23.2],
];

/* City name (lower case) to lon, lat. Add a row for anywhere missing,
   or pass { name, lat, lon } in offClock.places instead. */
const CITIES: Record<string, LonLat> = {
  agra: [78.0, 27.2], ahmedabad: [72.6, 23.0], ajmer: [74.6, 26.5], amritsar: [74.9, 31.6],
  bengaluru: [77.6, 13.0], bangalore: [77.6, 13.0], bhopal: [77.4, 23.3],
  bhubaneswar: [85.8, 20.3], chandigarh: [76.8, 30.7], chennai: [80.3, 13.1],
  coimbatore: [77.0, 11.0], darjeeling: [88.3, 27.0], dehradun: [78.0, 30.3],
  delhi: [77.2, 28.6], "new delhi": [77.2, 28.6], gangtok: [88.6, 27.3], goa: [73.8, 15.5],
  gurgaon: [77.0, 28.5], gurugram: [77.0, 28.5], guwahati: [91.7, 26.1], gwalior: [78.2, 26.2],
  hampi: [76.5, 15.3], hyderabad: [78.5, 17.4], indore: [75.9, 22.7], jaipur: [75.8, 26.9],
  jammu: [74.9, 32.7], jodhpur: [73.0, 26.3], kanpur: [80.3, 26.4], kochi: [76.3, 10.0],
  kodaikanal: [77.5, 10.2], kolkata: [88.4, 22.6], leh: [77.6, 34.2], lucknow: [80.9, 26.8],
  madurai: [78.1, 9.9], manali: [77.2, 32.2], mangaluru: [74.9, 12.9], mangalore: [74.9, 12.9],
  mumbai: [72.9, 19.1], munnar: [77.1, 10.1], mysuru: [76.6, 12.3], mysore: [76.6, 12.3],
  nagpur: [79.1, 21.1], nashik: [73.8, 20.0], noida: [77.3, 28.5], ooty: [76.7, 11.4],
  panaji: [73.8, 15.5], patna: [85.1, 25.6], pondicherry: [79.8, 11.9], puducherry: [79.8, 11.9],
  pune: [73.9, 18.5], raipur: [81.6, 21.3], ranchi: [85.3, 23.3], rishikesh: [78.3, 30.1],
  shillong: [91.9, 25.6], shimla: [77.2, 31.1], srinagar: [74.8, 34.1], surat: [72.8, 21.2],
  thiruvananthapuram: [76.9, 8.5], udaipur: [73.7, 24.6], vadodara: [73.2, 22.3],
  varanasi: [83.0, 25.3], visakhapatnam: [83.3, 17.7],
};

export type Place = string | { name: string; lat: number; lon: number };

const LON0 = 67.5;
const LAT1 = 37.5;
const KX = 0.93; // cos(22°): keeps the country's proportions
const STEP = 0.75; // degrees between dots
const UNIT = 10; // svg units per degree

export const ATLAS_W = Math.round((98 - LON0) * KX * UNIT);
export const ATLAS_H = Math.round((LAT1 - 7.5) * UNIT);

const project = ([lon, lat]: LonLat) => ({
  x: Math.round((lon - LON0) * KX * UNIT * 10) / 10,
  y: Math.round((LAT1 - lat) * UNIT * 10) / 10,
});

function inside([x, y]: LonLat) {
  let hit = false;
  for (let i = 0, j = INDIA.length - 1; i < INDIA.length; j = i++) {
    const [xi, yi] = INDIA[i];
    const [xj, yj] = INDIA[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

/* One path of zero-length round-capped strokes: every dot in one node. */
export function atlasDots() {
  let d = "";
  for (let lat = 37; lat >= 8; lat -= STEP) {
    for (let lon = 68; lon <= 97.5; lon += STEP / KX) {
      if (!inside([lon, lat])) continue;
      const p = project([lon, lat]);
      d += `M${p.x} ${p.y}h0`;
    }
  }
  return d;
}

export type Pin = { name: string; x: number; y: number };

/* Places that can be drawn. Unknown names stay in the written route only. */
export function atlasPins(places: Place[]): Pin[] {
  const pins: Pin[] = [];
  for (const p of places) {
    const name = typeof p === "string" ? p : p.name;
    const at: LonLat | undefined =
      typeof p === "string" ? CITIES[p.trim().toLowerCase()] : [p.lon, p.lat];
    // frame check, not inside(): coastal cities sit on the coarse outline's edge
    if (!at || at[0] < 68 || at[0] > 97.5 || at[1] < 8 || at[1] > 37) continue;
    pins.push({ name, ...project(at) });
  }
  return pins;
}

export const placeName = (p: Place) => (typeof p === "string" ? p : p.name);
