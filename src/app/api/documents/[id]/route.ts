import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { documents } from "@/lib/db/schema";
import { getMjSession, getPlayerSession } from "@/lib/auth/dal";
import { getUploadsDir } from "@/lib/env";

/**
 * Sert un document de référence. Frontière de sécurité : on autorise le MJ, OU
 * un joueur du **même JDR** ET seulement si le document est **déverrouillé**.
 * `?download=1` force le téléchargement (Content-Disposition: attachment).
 * `file_name` est un uuid généré côté serveur → aucun risque de path traversal.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  const doc = db.select().from(documents).where(eq(documents.id, id)).get();
  if (!doc) return new Response("Introuvable", { status: 404 });

  // Autorisation : MJ (tout), sinon joueur du JDR + document déverrouillé.
  const isMj = (await getMjSession()) !== null;
  if (!isMj) {
    const player = await getPlayerSession(doc.gameId);
    if (!player || !doc.isUnlocked) {
      return new Response("Accès refusé", { status: 403 });
    }
  }

  const filePath = path.join(
    getUploadsDir(),
    "documents",
    doc.gameId,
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
