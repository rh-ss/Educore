import { PrismaClient } from "@prisma/client";

declare global {
  var __prisma: PrismaClient | undefined;
}

export const prisma = global.__prisma || new PrismaClient({
  log: process.env.NODE_ENV === "development"
    ? ["error", "warn"]
    : ["error"],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
});

if (process.env.NODE_ENV !== "production") {
  global.__prisma = prisma;
}

// Connection pool settings for scale
prisma.$connect().catch((err) => {
  console.error("Database connection failed:", err);
  process.exit(1);
});

export default prisma;