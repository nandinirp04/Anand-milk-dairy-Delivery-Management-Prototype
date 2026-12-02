import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth/password";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 4) {
  throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters before running this command.");
}

const prisma = new PrismaClient();
const adminEmail = email!;
const adminPassword = password!;

async function main() {
  const passwordHash = await hashPassword(adminPassword);
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    create: { email: adminEmail, passwordHash },
    update: { passwordHash, isActive: true },
  });
  console.info("Admin account created or updated.");
}

main()
  .catch(() => {
    console.error("Admin account setup failed.");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
