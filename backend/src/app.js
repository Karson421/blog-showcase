import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import fs from "node:fs";
import path from "node:path";
import routes from "./routes/routes.js";
import { closeDatabase, getDatabase } from "./data/database.js";

const port = Number(process.env.PORT || 3030);
const isProduction =
  process.env.NODE_ENV === "production" || process.env.APP_MODE === "production";

if (isProduction && !process.env.JWT_KEY) {
  throw new Error("JWT_KEY must be configured when NODE_ENV or APP_MODE is production.");
}
if (!process.env.JWT_KEY && !isProduction) {
  process.env.JWT_KEY = "local-blog-showcase-only-secret-change-before-deployment";
}

const allowedOrigins = new Set([
  "http://localhost:5175",
  "http://127.0.0.1:5175",
  ...(process.env.FRONTEND_ORIGIN || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean)
]);

const app = express();
app.disable("x-powered-by");
app.use(morgan("dev"));
app.use(cookieParser());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        callback(null, true);
      } else {
        callback(new Error("This origin is not allowed by the local showcase API."));
      }
    },
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

const publicDirectory = path.resolve(process.cwd(), "public");
fs.mkdirSync(path.join(publicDirectory, "images"), { recursive: true });
app.use(express.static(publicDirectory));
app.use("/", routes);

await getDatabase();

const server = app.listen(port, "127.0.0.1", () => {
  const address = server.address();
  console.log(`Blog API listening on http://127.0.0.1:${address.port}`);
});

async function shutdown() {
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
