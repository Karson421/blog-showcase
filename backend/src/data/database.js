import sqlite3 from "sqlite3";
import { open } from "sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { seedShowcaseData } from "./showcase-seed.js";

let databasePromise;

const defaultSchemaPath = fileURLToPath(new URL("../sql/demo-schema.sql", import.meta.url));

export async function getDatabase() {
  if (!databasePromise) {
    databasePromise = openDatabase().catch((error) => {
      databasePromise = undefined;
      throw error;
    });
  }
  return databasePromise;
}

async function openDatabase() {
  const databasePath = process.env.DB_FILENAME || "./data/blog-showcase.sqlite";
  if (databasePath !== ":memory:") {
    fs.mkdirSync(path.dirname(path.resolve(databasePath)), { recursive: true });
  }

  const db = await open({ filename: databasePath, driver: sqlite3.Database });
  await db.exec("PRAGMA foreign_keys = ON");

  const schemaPath = process.env.DB_INIT_SCRIPT || defaultSchemaPath;
  await db.exec(fs.readFileSync(schemaPath, "utf8"));

  const isProduction =
    process.env.NODE_ENV === "production" || process.env.APP_MODE === "production";
  await db.exec("CREATE TABLE IF NOT EXISTS demo_copies(article_id INTEGER PRIMARY KEY REFERENCES articles(id) ON DELETE CASCADE)");
  if ((!isProduction && process.env.APP_MODE !== "empty") || process.env.SEED_SHOWCASE === "true") {
    await db.exec("BEGIN IMMEDIATE");
    try {
      await seedShowcaseData(db,isProduction);
      await db.exec("COMMIT");
    } catch(error) {
      await db.exec("ROLLBACK");
      throw error;
    }
  }

  return db;
}

export async function closeDatabase() {
  if (databasePromise) {
    const db = await databasePromise;
    await db.close();
    databasePromise = undefined;
  }
}
