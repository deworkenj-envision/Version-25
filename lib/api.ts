export type SessionUser = { id: string; name: string; email: string; role: "customer" | "admin"; createdAt: string; };
async function parseJson<T>(response: Response): Promise<T> { const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Request failed'); return data as T; }
export async function apiGet<T>(url: string){ return parseJson<T>(await fetch(url, { credentials: 'include', cache: 'no-store' })); }
export async function apiPost<T>(url: string, body?: unknown, method = 'POST'){ return parseJson<T>(await fetch(url, { method, credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })); }
