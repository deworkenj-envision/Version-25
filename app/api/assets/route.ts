import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { deleteAssetById, listAssets, saveAsset } from "@/lib/serverStore";
export async function GET(){ const user = await getSessionUser(); if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); return NextResponse.json({ assets: await listAssets(user.id) }); }
export async function POST(request: Request){ const user = await getSessionUser(); if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 }); const body = await request.json(); if (body.action === 'delete') { await deleteAssetById(user.id, String(body.id)); return NextResponse.json({ ok: true }); } return NextResponse.json({ asset: await saveAsset({ userId: user.id, name: String(body.name), dataUrl: String(body.dataUrl), kind: body.kind === 'logo' ? 'logo' : 'image' }) }); }
