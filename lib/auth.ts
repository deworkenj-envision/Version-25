import { cookies } from "next/headers";
import { getUserForToken } from "@/lib/serverStore";
export const SESSION_COOKIE = "plx_session";
export async function getSessionUser(){ const token = (await cookies()).get(SESSION_COOKIE)?.value; return token ? getUserForToken(token) : null; }
