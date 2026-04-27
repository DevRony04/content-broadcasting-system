/**
 * Prisma seed script.
 * Creates 1 Principal and 2 Teachers with pre-hashed passwords.
 *
 * Run:  npx prisma db seed  OR  npm run seed
 *
 * Default credentials:
 *   principal@school.com  / password123
 *   teacher1@school.com   / password123
 *   teacher2@school.com   / password123
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 12);

  // ── Principal ────────────────────────────────────────
  const principal = await prisma.user.upsert({
    where: { email: 'principal@school.com' },
    update: {},
    create: {
      name: 'Dr. Sarah Williams',
      email: 'principal@school.com',
      passwordHash,
      role: 'PRINCIPAL',
    },
  });
  console.log(`✅ Principal seeded: ${principal.name} (${principal.email})`);

  // ── Teacher 1 ────────────────────────────────────────
  const teacher1 = await prisma.user.upsert({
    where: { email: 'teacher1@school.com' },
    update: {},
    create: {
      name: 'John Doe',
      email: 'teacher1@school.com',
      passwordHash,
      role: 'TEACHER',
    },
  });
  console.log(`✅ Teacher seeded:   ${teacher1.name} (${teacher1.email})`);

  // ── Teacher 2 ────────────────────────────────────────
  const teacher2 = await prisma.user.upsert({
    where: { email: 'teacher2@school.com' },
    update: {},
    create: {
      name: 'Jane Smith',
      email: 'teacher2@school.com',
      passwordHash,
      role: 'TEACHER',
    },
  });
  console.log(`✅ Teacher seeded:   ${teacher2.name} (${teacher2.email})`);

  console.log('\n🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
