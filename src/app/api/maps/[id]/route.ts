import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { games, maps } from "@/lib/db/schema";
import { getPlayerSession, mjOwnsSystem } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { extOf, mimeForImage } from "@/lib/maps/constants";

/**
 * Sert l'image d'une carte, affichée **dans l'application**. La carte est
 * rattachée à un SYSTÈME : MJ (tout), OU joueur ayant une session valide sur
 * une session de ce système ET carte **déverrouillée**. `image_path` est un
 * uuid généré côté serveur → pas de path traversal. Toujours servi `inline`.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const map = db.select().from(maps).where(eq(maps.id, id)).get();
  if (!map) return new Response("Introuvable", { status: 404 });

  // MJ propriétaire du système → accès complet ; sinon joueur + déverrouillé.
  const ownerMj = await mjOwnsSystem(map.systemId);
  if (!ownerMj) {
    if (!map.isUnlocked) return new Response("Accès refusé", { status: 403 });
    // Joueur autorisé s'il a une session valide sur une session du système.
    const sessions = db
      .select({ id: games.id })
      .from(games)
      .where(eq(games.systemId, map.systemId))
      .all();
    let ok = false;
    for (const s of sessions) {
      if (await getPlayerSession(s.id)) {
        ok = true;
        break;
      }
    }
    if (!ok) return new Response("Accès refusé", { status: 403 });
  }

  const filePath = path.join(
    getUploadsDir(),
    "maps",
    map.systemId,
    map.imagePath,
  );

  let bytes: Buffer;
  try {
    bytes = await fs.readFile(filePath);
  } catch {
    return new Response("Image manquante", { status: 404 });
  }

  const mime = mimeForImage(extOf(map.imagePath)) ?? "application/octet-stream";
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": mime,
      "Content-Length": String(bytes.length),
      // Verrouillage révocable : on ne met pas en cache pour couper l'accès net.
      "Cache-Control": "private, no-store",
    },
  });
}
