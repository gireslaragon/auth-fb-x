import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { and, eq, ne } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { user } from "@/db/schema";

export async function POST(request: Request) {
  // réservé aux utilisateurs connectés
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  }

  const { phoneNumber } = await request.json();
  if (
    typeof phoneNumber !== "string" ||
    !/^\+[1-9]\d{7,14}$/.test(phoneNumber)
  ) {
    return NextResponse.json({ error: "Numéro invalide" }, { status: 400 });
  }

  // ce numéro appartient-il à un AUTRE utilisateur ?
  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(and(eq(user.phoneNumber, phoneNumber), ne(user.id, session.user.id)))
    .limit(1);

  return NextResponse.json({ available: !existing });
}