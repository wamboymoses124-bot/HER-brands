import { execSync } from "node:child_process";

const url = process.env.DATABASE_URL ?? "";
if (!url.startsWith("postgres")) process.exit(0);
execSync("npx prisma db push", { stdio: "inherit" });
// Fill the database with the demo catalogue. Safe to run on every build: it only adds what is missing.
execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
