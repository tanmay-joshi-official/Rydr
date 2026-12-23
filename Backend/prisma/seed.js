import dotenv from "dotenv";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const prisma = new PrismaClient();

const users = [
  {
    name: "Demo Customer",
    email: "customer@rydr.local",
    password: "Customer123!",
    role: Role.CUSTOMER,
  },
  {
    name: "Demo Driver",
    email: "driver@rydr.local",
    password: "Driver123!",
    role: Role.DRIVER,
  },
  {
    name: "Demo Admin",
    email: "admin@rydr.local",
    password: "Admin123!",
    role: Role.ADMIN,
  },
];

async function main() {
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
        passwordHash: await bcrypt.hash(user.password, 12),
      },
      create: {
        name: user.name,
        email: user.email,
        role: user.role,
        passwordHash: await bcrypt.hash(user.password, 12),
      },
    });
  }

  console.log("Seeded customer, driver, and admin users.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
