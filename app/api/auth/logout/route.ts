import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE } from "@/lib/auth";
import { deleteSession } from "@/lib/serverStore";
export async function POST(){ const token = (await cookies()).get(SESSION_COOKIE)?.value; if (token) await deleteSession(token); const response = NextResponse.json({ ok: true }); response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 }); return response; }
