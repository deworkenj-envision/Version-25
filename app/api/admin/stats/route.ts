import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getAdminStats } from "@/lib/serverStore";
export async function GET(){ const user = await getSessionUser(); if (!user || user.role !== 'admin') return NextResponse.json({ error: 'Admin required' }, { status: 403 }); return NextResponse.json({ stats: await getAdminStats() }); }
