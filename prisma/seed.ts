import { PrismaClient, GlobalRole, UserStatus } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME ?? "Administrador Global";

  if (!email || !password) {
    console.log("Skipping seed: SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD are required.");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.user.upsert({
    where: { email: email.trim().toLowerCase() },
    update: {
      name,
      passwordHash,
      status: UserStatus.ATIVO,
      globalRole: GlobalRole.ADMINISTRADOR_GLOBAL,
      activatedAt: new Date()
    },
    create: {
      email: email.trim().toLowerCase(),
      name,
      passwordHash,
      status: UserStatus.ATIVO,
      globalRole: GlobalRole.ADMINISTRADOR_GLOBAL,
      activatedAt: new Date()
    }
  });

  console.log(`Seeded Administrador Global: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
