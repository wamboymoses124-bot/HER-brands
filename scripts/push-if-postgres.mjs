import { execSync } from "node:child_process";

const url = process.env.DATABASE_URL ?? "";
if (!url.startsWith("postgres")) process.exit(0);
execSync("npx prisma db push", { stdio: "inherit" });
