import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { notes, type Note } from "@/lib/db/schema";
import { sanitizeNoteContent, titleClamp } from "./content";

/**
 * Couche d'accès aux notes. Le `owner` vaut `'mj'` ou l'id d'un joueur ; il est
 * TOUJOURS re-dérivé de la session par l'appelant (jamais du client). Chaque
 * requête est filtrée par `gameId` **et** `owner` → cloisonnement strict : une
 * note n'est lisible/modifiable que par son propriétaire, dans son JDR.
 */

/** Forme sérialisable renvoyée au client (Date → epoch ms). */
export type NoteView = {
  id: string;
  title: string;
  content: string;
  updatedAt: number;
};

const uid = () => crypto.randomUUID();

function toView(r: Pick<Note, "id" | "title" | "content" | "updatedAt">): NoteView {
  return {
    id: r.id,
    title: r.title,
    content: r.content,
    updatedAt: r.updatedAt.getTime(),
  };
}

/** Notes du propriétaire dans ce JDR, les plus récemment modifiées en premier. */
export function listNotes(gameId: string, owner: string): NoteView[] {
  return db
    .select()
    .from(notes)
    .where(and(eq(notes.gameId, gameId), eq(notes.owner, owner)))
    .orderBy(desc(notes.updatedAt))
    .all()
    .map(toView);
}

/** Crée une note vierge et la renvoie. */
export function createNote(gameId: string, owner: string): NoteView {
  const row = {
    id: uid(),
    gameId,
    owner,
    title: "",
    content: sanitizeNoteContent(""),
    updatedAt: new Date(),
  };
  db.insert(notes).values(row).run();
  return toView(row);
}

/** Met à jour titre et/ou contenu. Renvoie `false` si la note n'appartient pas au couple (gameId, owner). */
export function updateNote(
  gameId: string,
  owner: string,
  id: string,
  patch: { title?: string; content?: string },
): boolean {
  const set: Partial<Note> = { updatedAt: new Date() };
  if (patch.title !== undefined) set.title = titleClamp(patch.title);
  if (patch.content !== undefined) set.content = sanitizeNoteContent(patch.content);

  const res = db
    .update(notes)
    .set(set)
    .where(
      and(eq(notes.id, id), eq(notes.gameId, gameId), eq(notes.owner, owner)),
    )
    .run();
  return res.changes > 0;
}

/** Supprime une note. Renvoie `false` si elle n'appartient pas au couple (gameId, owner). */
export function deleteNote(gameId: string, owner: string, id: string): boolean {
  const res = db
    .delete(notes)
    .where(
      and(eq(notes.id, id), eq(notes.gameId, gameId), eq(notes.owner, owner)),
    )
    .run();
  return res.changes > 0;
}
