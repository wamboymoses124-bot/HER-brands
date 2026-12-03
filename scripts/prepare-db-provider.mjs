import fs from "node:fs";

const url = process.env.DATABASE_URL ?? "";
if (!url.startsWith("postgres")) {
  process.exit(0);
}
const file = "prisma/schema.prisma";
const text = fs.readFileSync(file, "utf8");
if (!text.includes('provider = "sqlite"')) process.exit(0);
fs.writeFileSync(file, text.replace('provider = "sqlite"', 'provider = "postgresql"'));
console.log("This build is using PostgreSQL.");
