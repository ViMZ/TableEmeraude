import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { documents, games } from "@/lib/db/schema";
import { getPlayerSession, mjOwnsSystem } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";

/**
 * Sert un document de référence, rattaché à un SYSTÈME. Frontière de sécurité :
 * MJ (tout), OU un joueur ayant une session valide sur une session de ce système
 * ET seulement si le document est **déverrouillé**. `?download=1` force le
 * téléchargement. `file_name` est un uuid serveur → aucun path traversal.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const doc = db.select().from(documents).where(eq(documents.id, id)).get();
  if (!doc) return new Response("Introuvable", { status: 404 });

  // Autorisation : MJ **propriétaire** du système (tout), sinon joueur d'une
  // session du système + document déverrouillé.
  const ownerMj = await mjOwnsSystem(doc.systemId);
  if (!ownerMj) {
    if (!doc.isUnlocked) return new Response("Accès refusé", { status: 403 });
    const sessions = db
      .select({ id: games.id })
      .from(games)
      .where(eq(games.systemId, doc.systemId))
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
    "documents",
    doc.systemId,
    doc.fileName,
  );

  let bytes: Buffer;
  try {
    bytes = await fs.readFile(filePath);
  } catch {
    return new Response("Fichier manquant", { status: 404 });
  }

  const download = request.nextUrl.searchParams.get("download") === "1";
  const disposition = download ? "attachment" : "inline";

  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": doc.mimeType,
      "Content-Length": String(bytes.length),
      "Content-Disposition": `${disposition}; ${contentDispositionName(doc.name)}`,
      "Cache-Control": "private, no-store",
    },
  });
}

/**
 * Nom de fichier pour l'en-tête Content-Disposition : repli ASCII + variante
 * UTF-8 encodée (RFC 5987) pour préserver les accents.
 */
function contentDispositionName(name: string): string {
  const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  const encoded = encodeURIComponent(name);
  return `filename="${ascii}"; filename*=UTF-8''${encoded}`;
}
