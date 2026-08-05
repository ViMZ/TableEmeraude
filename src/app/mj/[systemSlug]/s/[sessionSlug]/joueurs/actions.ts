"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getSessionBySlug, getSystemBySlug, requireMj } from "@/lib/auth/dal";
import { deleteSessionPlayer } from "@/lib/players/store";

/**
 * Supprime un profil joueur de la session (auth MJ + revérification que le
 * joueur appartient bien à cette session). Efface fiche, jets et notes.
 */
export async function deletePlayer(
  systemSlug: string,
  sessionSlug: string,
  playerId: string,
): Promise<void> {
  await requireMj();
  const system = await getSystemBySlug(systemSlug);
  if (!system) return;
  const session = await getSessionBySlug(system.id, sessionSlug);
  if (!session) return;

  await deleteSessionPlayer(session.id, playerId);
  revalidatePath(`/mj/${systemSlug}/s/${sessionSlug}/joueurs`);
  redirect(`/mj/${systemSlug}/s/${sessionSlug}/joueurs`);
}
