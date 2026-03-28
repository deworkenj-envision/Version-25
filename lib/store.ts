export interface StoredQuote {
  id: string;
  product: string;
  quantity: number;
  total: number;
  turnaround: string;
  createdAt: string;
}

export interface StoredOrder {
  id: string;
  product: string;
  total: number;
  status: "Awaiting Artwork" | "Pending Payment" | "In Production" | "Quality Check" | "Shipped";
  eta: string;
  designId?: string;
  customer?: string;
}

export interface AssetRecord {
  id: string;
  name: string;
  dataUrl: string;
  kind: "logo" | "image";
  createdAt: string;
}

export interface DesignVersion {
  id: string;
  createdAt: string;
  label: string;
  svg: string;
  previewDataUrl?: string;
}

export interface DesignRecord {
  id: string;
  name: string;
  product: string;
  prompt: string;
  svg: string;
  previewDataUrl?: string;
  palette: string[];
  assetId?: string;
  createdAt: string;
  updatedAt: string;
  versions: DesignVersion[];
}

const QUOTES_KEY = "plx_quotes_v23";
const CART_KEY = "plx_cart_v23";
const ORDERS_KEY = "plx_orders_v23";
const ARTWORK_KEY = "plx_artwork_v23";
const ASSETS_KEY = "plx_assets_v23";
const DESIGNS_KEY = "plx_designs_v23";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getQuotes() { return read<StoredQuote[]>(QUOTES_KEY, []); }
export function saveQuote(quote: StoredQuote) { write(QUOTES_KEY, [quote, ...getQuotes()].slice(0, 12)); }
export function getCart() { return read<StoredQuote | null>(CART_KEY, null); }
export function setCart(quote: StoredQuote) { write(CART_KEY, quote); }
export function clearCart() { if (typeof window !== "undefined") window.localStorage.removeItem(CART_KEY); }

export function getOrders() {
  return read<StoredOrder[]>(ORDERS_KEY, [
    { id: "PLX-2048", product: "Luxury Business Cards", status: "In Production", total: 128, eta: "Apr 1", designId: "seed-1", customer: "Envision Direct" },
    { id: "PLX-2051", product: "Real Estate Flyers", status: "Shipped", total: 212.5, eta: "Mar 30", designId: "seed-2", customer: "Lakeview Realty" },
    { id: "PLX-2055", product: "Vinyl Banner", status: "Awaiting Artwork", total: 89, eta: "Apr 3", customer: "Apex Legal" }
  ]);
}
export function addOrder(order: StoredOrder) { write(ORDERS_KEY, [order, ...getOrders()].slice(0, 20)); }
export function updateOrderStatus(id: string, status: StoredOrder["status"]) {
  write(ORDERS_KEY, getOrders().map((order) => order.id === id ? { ...order, status } : order));
}

export function getArtwork() { return read<string[]>(ARTWORK_KEY, ["luxury-card-front.pdf", "open-house-flyer.ai", "banner-proof-v3.png"]); }
export function saveArtwork(name: string) { write(ARTWORK_KEY, [name, ...getArtwork()].slice(0, 20)); }

export function getAssets() { return read<AssetRecord[]>(ASSETS_KEY, []); }
export function saveAsset(asset: AssetRecord) { write(ASSETS_KEY, [asset, ...getAssets()].slice(0, 30)); }
export function deleteAsset(id: string) { write(ASSETS_KEY, getAssets().filter((asset) => asset.id !== id)); }

export function getDesigns() { return read<DesignRecord[]>(DESIGNS_KEY, []); }
export function saveDesign(design: DesignRecord) {
  const existing = getDesigns();
  const next = [design, ...existing.filter((item) => item.id !== design.id)].slice(0, 40);
  write(DESIGNS_KEY, next);
}
export function deleteDesign(id: string) { write(DESIGNS_KEY, getDesigns().filter((design) => design.id !== id)); }
export function duplicateDesign(id: string) {
  const source = getDesigns().find((design) => design.id === id);
  if (!source) return;
  const now = new Date().toISOString();
  const copy: DesignRecord = {
    ...source,
    id: `${source.id}-copy-${Date.now()}`,
    name: `${source.name} Copy`,
    createdAt: now,
    updatedAt: now,
    versions: source.versions.map((version, index) => ({ ...version, id: `${version.id}-copy-${index}` }))
  };
  saveDesign(copy);
}
