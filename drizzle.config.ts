import path from "node:path";
import { defineConfig } from "drizzle-kit";

const dataDir = process.env.DATA_DIR || path.join(process.cwd(), ".data");

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: path.join(dataDir, "table-emeraude.db"),
  },
});
