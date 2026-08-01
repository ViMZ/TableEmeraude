import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { maps } from "@/lib/db/schema";
import { getMjSession, getPlayerSession } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";
import { extOf, mimeForImage } from "@/lib/maps/constants";

/**
 * Sert l'image d'une carte, affichée **dans l'application**. Frontière de
 * sécurité identique aux documents : MJ (tout), OU joueur du même JDR ET carte
 * **déverrouillée**. `image_path` est un uuid généré côté serveur → pas de path
 * traversal. Toujours servi `inline` (jamais de téléchargement forcé).
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const map = db.select().from(maps).where(eq(maps.id, id)).get();
  if (!map) return new Response("Introuvable", { status: 404 });

  const isMj = (await getMjSession()) !== null;
  if (!isMj) {
    const player = await getPlayerSession(map.gameId);
    if (!player || !map.isUnlocked) {
      return new Response("Accès refusé", { status: 403 });
    }
  }

  const filePath = path.join(
    getUploadsDir(),
    "maps",
    map.gameId,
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
