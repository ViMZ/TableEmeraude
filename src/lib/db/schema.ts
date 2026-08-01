import { sql } from "drizzle-orm";
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/**
 * Un JDR (partie/campagne). Racine de tout le cloisonnement : chaque autre
 * entité référence `game_id`, et toute requête est filtrée par ce champ.
 */
export const games = sqliteTable("games", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  // Identifiant lisible utilisé dans les URL côté MJ.
  slug: text("slug").notNull().unique(),
  // Jeton non devinable : c'est le lien unique donné aux joueurs.
  inviteToken: text("invite_token").notNull().unique(),
  // Config libre par JDR (ex. gabarit de fiche), remplie plus tard.
  config: text("config", { mode: "json" })
    .$type<Record<string, unknown>>()
    .notNull()
    .default(sql`'{}'`),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

/**
 * Profil joueur, SCOPÉ à un JDR. Pas de vrai compte : nom + mot de passe,
 * unique au sein d'un même JDR (deux JDR peuvent avoir un « Maxence »).
 */
export const players = sqliteTable(
  "players",
  {
    id: text("id").primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    lastSeenAt: integer("last_seen_at", { mode: "timestamp" }),
  },
  (t) => [uniqueIndex("players_game_name_unq").on(t.gameId, t.name)],
);

/** Fiche de personnage : une par joueur (« recréer » = réinitialiser `data`). */
export const characterSheets = sqliteTable(
  "character_sheets",
  {
    id: text("id").primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    playerId: text("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    data: text("data", { mode: "json" })
      .$type<Record<string, unknown>>()
      .notNull()
      .default(sql`'{}'`),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [uniqueIndex("sheets_player_unq").on(t.playerId)],
);

/**
 * Carte. Les joueurs ne voient que celles dont `is_unlocked = true`.
 * L'image est servie par un Route Handler qui revérifie ce flag.
 */
export const maps = sqliteTable("maps", {
  id: text("id").primaryKey(),
  gameId: text("game_id")
    .notNull()
    .references(() => games.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  imagePath: text("image_path").notNull(),
  isUnlocked: integer("is_unlocked", { mode: "boolean" })
    .notNull()
    .default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

/**
 * Jet de dé. Journal partagé (visible du MJ et des joueurs du JDR). Le résultat
 * est généré côté serveur ; `label`/`diceType` sont dénormalisés au moment du jet.
 */
export const diceRolls = sqliteTable(
  "dice_rolls",
  {
    id: text("id").primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    playerId: text("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    diceType: text("dice_type").notNull(),
    result: integer("result").notNull(),
    /** Condition évaluée (nullable si aucune) et issue du jet. */
    op: text("op"),
    threshold: integer("threshold"),
    success: integer("success", { mode: "boolean" }),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [index("dice_rolls_game_created_idx").on(t.gameId, t.createdAt)],
);

/** Note. `owner` vaut 'mj' ou l'id d'un joueur. */
export const notes = sqliteTable("notes", {
  id: text("id").primaryKey(),
  gameId: text("game_id")
    .notNull()
    .references(() => games.id, { onDelete: "cascade" }),
  owner: text("owner").notNull(),
  title: text("title").notNull().default(""),
  content: text("content").notNull().default(""),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

/**
 * Document de référence uploadé par le MJ. Verrouillable comme les cartes :
 * les joueurs ne voient que ceux dont `is_unlocked = true`. Le fichier est servi
 * par un Route Handler qui revérifie l'appartenance au JDR (et le déverrouillage
 * pour les joueurs). `file_name` est un basename généré côté serveur (uuid).
 */
export const documents = sqliteTable(
  "documents",
  {
    id: text("id").primaryKey(),
    gameId: text("game_id")
      .notNull()
      .references(() => games.id, { onDelete: "cascade" }),
    // Nom affiché (par défaut le nom du fichier d'origine).
    name: text("name").notNull(),
    // Basename stocké sur disque (`<uuid>.<ext>`), jamais fourni par le client.
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type").notNull(),
    size: integer("size").notNull(),
    isUnlocked: integer("is_unlocked", { mode: "boolean" })
      .notNull()
      .default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => [index("documents_game_sort_idx").on(t.gameId, t.sortOrder)],
);

export type Game = typeof games.$inferSelect;
export type Player = typeof players.$inferSelect;
export type CharacterSheet = typeof characterSheets.$inferSelect;
export type MapRow = typeof maps.$inferSelect;
export type Note = typeof notes.$inferSelect;
export type DiceRoll = typeof diceRolls.$inferSelect;
export type DocumentRow = typeof documents.$inferSelect;
