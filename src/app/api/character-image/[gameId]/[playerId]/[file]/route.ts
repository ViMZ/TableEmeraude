import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { games } from "@/lib/db/schema";
import { getPlayerSession, mjOwnsSystem } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { extOf, mimeForImage } from "@/lib/maps/constants";

const SAFE = /^[A-Za-z0-9_-]+$/;
const SAFE_FILE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9]+$/;

/**
 * Sert la photo d'un personnage. Toujours `inline`. Auth : MJ **propriétaire**
 * du système de la partie, OU le **joueur lui-même** (session valide sur ce JDR
 * ET ce `playerId`). Les segments sont validés (basenames sûrs) → pas de path
 * traversal.
 */
export async function GET(
  _request: NextRequest,
  {
    params,
  }: { params: Promise<{ gameId: string; playerId: string; file: string }> },
) {
  const { gameId, playerId, file } = await params;
  if (!SAFE.test(gameId) || !SAFE.test(playerId) || !SAFE_FILE.test(file)) {
    return new Response("Introuvable", { status: 404 });
  }

  const game = db
    .select({ id: games.id, systemId: games.systemId })
    .from(games)
    .where(eq(games.id, gameId))
    .get();
  if (!game) return new Response("Introuvable", { status: 404 });

  const ownerMj = await mjOwnsSystem(game.systemId);
  let authorized = ownerMj;
  if (!authorized) {
    const current = await getPlayerSession(gameId);
    authorized = current != null && current.player.id === playerId;
  }
  if (!authorized) return new Response("Accès refusé", { status: 403 });

  const filePath = path.join(
    getUploadsDir(),
    "avatars",
    gameId,
    playerId,
    file,
  );
  let bytes: Buffer;
  try {
    bytes = await fs.readFile(filePath);
  } catch {
    return new Response("Image manquante", { status: 404 });
  }

  const mime = mimeForImage(extOf(file)) ?? "application/octet-stream";
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": mime,
      "Content-Length": String(bytes.length),
      "Cache-Control": "private, no-store",
    },
  });
}
