import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const users = [
    {
      name: "Demo Kullanici",
      email: "demo@sunuproje.com",
      password: "demo123",
      role: "user",
    },
    {
      name: "Admin",
      email: "admin@sunuproje.com",
      password: "admin123",
      role: "admin",
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name,
        email: u.email,
        passwordHash: bcrypt.hashSync(u.password, 10),
        role: u.role,
      },
    });
  }

  console.log("Seed tamamlandi: 2 demo kullanici olusturuldu.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
