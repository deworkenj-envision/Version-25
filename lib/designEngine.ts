export type ProductType = "business-cards" | "flyer" | "postcard" | "banner";

export type EditableFields = {
  brand: string;
  headline: string;
  subheadline: string;
  details: string;
  cta: string;
};

export type DesignConcept = {
  id: string;
  name: string;
  mood: string;
  palette: [string, string, string, string];
  fields: EditableFields;
  svg: string;
};

const palettes = [
  ["#0B1020", "#3B82F6", "#A855F7", "#F8FAFC"],
  ["#111827", "#F59E0B", "#FDE68A", "#FFF7ED"],
  ["#081C15", "#2D6A4F", "#95D5B2", "#F1FAEE"],
  ["#1F2937", "#EF4444", "#FCA5A5", "#FEF2F2"],
  ["#172554", "#38BDF8", "#7DD3FC", "#EFF6FF"],
  ["#3F1D2E", "#EC4899", "#F9A8D4", "#FFF1F2"]
] as const;

const moods = [
  "Minimal luxury",
  "Bold sales push",
  "Modern editorial",
  "Premium corporate",
  "High-contrast launch",
  "Elegant boutique"
];

function hash(input: string) {
  let h = 0;
  for (let i = 0; i < input.length; i += 1) h = (h * 31 + input.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function pick<T>(list: readonly T[], seed: number, offset = 0): T {
  return list[(seed + offset) % list.length];
}

function titleCase(text: string) {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

function inferBrand(brief: string) {
  const words = brief.replace(/[^a-zA-Z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const picked = words.slice(0, 2).join(" ") || "Envision Direct";
  return titleCase(picked);
}

function inferHeadline(brief: string, product: ProductType) {
  const compact = brief.trim();
  if (!compact) return product === "business-cards" ? "Make a premium first impression" : "Launch your next campaign beautifully";
  const sentence = compact.length > 72 ? compact.slice(0, 72).trim() + "…" : compact;
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

export function getProductSize(product: ProductType) {
  switch (product) {
    case "business-cards":
      return { width: 1050, height: 600, label: "3.5 × 2 in" };
    case "flyer":
      return { width: 900, height: 1275, label: "5.5 × 8.5 in" };
    case "postcard":
      return { width: 1200, height: 675, label: "6 × 4 in" };
    case "banner":
      return { width: 1400, height: 800, label: "6 × 3 ft ratio" };
  }
}

function buildSvg(product: ProductType, palette: [string, string, string, string], fields: EditableFields, variant: number) {
  const { width, height } = getProductSize(product);
  const [bg, accent, accentSoft, text] = palette;
  const titleSize = product === "banner" ? 70 : product === "flyer" ? 58 : 44;
  const subSize = product === "banner" ? 30 : 24;
  const bodySize = product === "business-cards" ? 22 : 26;
  const ctaY = height - 70;
  const overlayOpacity = product === "business-cards" ? 0.22 : 0.28;
  const bandX = variant % 2 === 0 ? width * 0.58 : width * 0.52;
  const circleCx = variant % 2 === 0 ? width * 0.18 : width * 0.82;
  const circleCy = variant % 2 === 0 ? height * 0.12 : height * 0.2;
  const bodyY = product === "business-cards" ? 290 : 390;

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}" />
      <stop offset="100%" stop-color="${accent}" />
    </linearGradient>
    <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${accentSoft}" stop-opacity="0.9" />
      <stop offset="100%" stop-color="${accent}" stop-opacity="0.22" />
    </linearGradient>
    <filter id="blur"><feGaussianBlur stdDeviation="30" /></filter>
  </defs>
  <rect width="100%" height="100%" rx="34" fill="url(#bgGrad)" />
  <rect x="${bandX}" y="0" width="${width * 0.5}" height="${height}" fill="url(#bandGrad)" opacity="${overlayOpacity}" />
  <circle cx="${circleCx}" cy="${circleCy}" r="${height * 0.22}" fill="${accentSoft}" opacity="0.24" filter="url(#blur)" />
  <circle cx="${width * 0.9}" cy="${height * 0.9}" r="${height * 0.18}" fill="${accent}" opacity="0.14" filter="url(#blur)" />
  <rect x="42" y="42" width="${product === "business-cards" ? 220 : 260}" height="44" rx="22" fill="rgba(255,255,255,0.10)" stroke="rgba(255,255,255,0.18)" />
  <text x="66" y="71" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700" fill="${text}">${escapeXml(fields.brand)}</text>
  <text x="60" y="${product === "business-cards" ? 170 : 210}" font-family="Arial, Helvetica, sans-serif" font-size="${titleSize}" font-weight="800" fill="${text}">${escapeXml(fields.headline)}</text>
  <text x="60" y="${product === "business-cards" ? 215 : 265}" font-family="Arial, Helvetica, sans-serif" font-size="${subSize}" font-weight="500" fill="${text}" opacity="0.88">${escapeXml(fields.subheadline)}</text>
  <text x="60" y="${bodyY}" font-family="Arial, Helvetica, sans-serif" font-size="${bodySize}" font-weight="500" fill="${text}" opacity="0.78">${escapeXml(fields.details)}</text>
  <rect x="60" y="${ctaY - 34}" width="${product === "banner" ? 300 : 240}" height="56" rx="28" fill="${text}" opacity="0.96" />
  <text x="88" y="${ctaY + 2}" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="800" fill="${bg}">${escapeXml(fields.cta)}</text>
  <text x="${width - 250}" y="${height - 38}" font-family="Arial, Helvetica, sans-serif" font-size="20" font-weight="700" fill="${text}" opacity="0.8">Print-ready concept</text>
</svg>`;
}

export function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function renderConceptSvg(product: ProductType, palette: [string, string, string, string], fields: EditableFields, variant = 0) {
  return buildSvg(product, palette, fields, variant);
}

export function generateConcepts(brief: string, product: ProductType): DesignConcept[] {
  const seed = hash(`${product}:${brief || "blank"}`);
  const brand = inferBrand(brief);
  const headline = inferHeadline(brief, product);
  const baseFields: EditableFields = {
    brand,
    headline,
    subheadline: product === "business-cards" ? "Premium print identity system" : "High-conversion print creative with modern layout hierarchy",
    details:
      product === "business-cards"
        ? "envisiondirect.net • hello@envisiondirect.net • (555) 240-1122"
        : "Designed for quick proofing, premium production, and stronger response rates.",
    cta: product === "business-cards" ? "Book your print run" : "Start your campaign"
  };

  return [0, 1, 2].map((index) => {
    const palette = pick(palettes, seed, index) as [string, string, string, string];
    const mood = pick(moods, seed, index);
    const fields: EditableFields = {
      ...baseFields,
      headline: index === 0 ? baseFields.headline : `${baseFields.headline.split(" ").slice(0, 4).join(" ")}`,
      subheadline: index === 1 ? `${mood} • ${getProductSize(product).label}` : baseFields.subheadline,
      cta: index === 2 ? "Approve this concept" : baseFields.cta
    };
    return {
      id: `${seed}-${index}`,
      name: `${mood} Concept ${index + 1}`,
      mood,
      palette,
      fields,
      svg: buildSvg(product, palette, fields, index)
    };
  });
}
