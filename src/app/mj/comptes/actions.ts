"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentMj, requireAdmin } from "@/lib/auth/dal";
import { hashPassword } from "@/lib/auth/password";
import {
  createMjAccount,
  deleteMjAccount,
  getMjById,
  passwordInUse,
  setMjPassword,
} from "@/lib/mj/store";

export type ActionState = { error?: string; ok?: string };

const nameSchema = z.string().trim().min(1, "Nom requis.").max(40, "Nom trop long.");
const passwordSchema = z
  .string()
  .min(3, "Mot de passe trop court (3 caractères min).")
  .max(100);

/** Ajoute un compte MJ (admin). Le mot de passe doit être unique (login = mdp). */
export async function createMjAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const name = nameSchema.safeParse(formData.get("name"));
  if (!name.success) return { error: name.error.issues[0].message };
  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return { error: password.error.issues[0].message };

  if (passwordInUse(password.data)) {
    return { error: "Ce mot de passe est déjà utilisé par un autre compte." };
  }

  createMjAccount(name.data, hashPassword(password.data));
  revalidatePath("/mj/comptes");
  return { ok: `Compte « ${name.data} » créé.` };
}

/** Réinitialise le mot de passe d'un compte (admin). */
export async function resetPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const mjId = String(formData.get("mjId") ?? "");
  const target = getMjById(mjId);
  if (!target) return { error: "Compte introuvable." };

  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return { error: password.error.issues[0].message };
  if (passwordInUse(password.data, mjId)) {
    return { error: "Ce mot de passe est déjà utilisé par un autre compte." };
  }

  setMjPassword(mjId, hashPassword(password.data));
  revalidatePath("/mj/comptes");
  return { ok: `Mot de passe de « ${target.name} » réinitialisé.` };
}

/** Change son propre mot de passe (tout MJ). */
export async function changeMyPasswordAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const me = await getCurrentMj();
  if (!me) return { error: "Session expirée." };

  const password = passwordSchema.safeParse(formData.get("password"));
  if (!password.success) return { error: password.error.issues[0].message };
  if (passwordInUse(password.data, me.id)) {
    return { error: "Ce mot de passe est déjà utilisé par un autre compte." };
  }

  setMjPassword(me.id, hashPassword(password.data));
  return { ok: "Ton mot de passe a été changé." };
}

/** Supprime un compte MJ et tout ce qu'il possède (admin, jamais soi-même). */
export async function deleteMjAction(mjId: string): Promise<void> {
  const admin = await requireAdmin();
  if (mjId === admin.id) return; // garde-fou : pas d'auto-suppression
  const target = getMjById(mjId);
  if (!target || target.isAdmin) return;

  await deleteMjAccount(mjId);
  revalidatePath("/mj/comptes");
  redirect("/mj/comptes");
}
