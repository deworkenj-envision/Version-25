import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { listQuotes, saveQuote } from "@/lib/serverStore";
export async function GET(){ const user = await getSessionUser(); if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); return NextResponse.json({ quotes: await listQuotes(user.id) }); }
export async function POST(request: Request){ const user = await getSessionUser(); if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); const body = await request.json(); return NextResponse.json({ quote: await saveQuote({ userId: user.id, product: String(body.product), quantity: Number(body.quantity), total: Number(body.total), turnaround: String(body.turnaround) }) }); }
