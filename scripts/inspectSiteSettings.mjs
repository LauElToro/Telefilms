import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

try {
  const row = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  console.log(JSON.stringify(row, null, 2));
} finally {
  await prisma.$disconnect();
}

