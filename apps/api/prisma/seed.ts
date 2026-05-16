/**
 * Seed inicial: crea el superadmin y un conjunto de ejemplo con datos demo
 * para poder probar el dashboard sin backend de producción.
 */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const email = (
    process.env.SEED_SUPERADMIN_EMAIL ?? 'superadmin@conjuntos.local'
  ).toLowerCase();
  const password = process.env.SEED_SUPERADMIN_PASSWORD ?? 'Superadmin123*';

  const superadmin = await prisma.usuario.upsert({
    where: { email },
    update: {},
    create: {
      nombre: 'Super Admin',
      email,
      passwordHash: await bcrypt.hash(password, 10),
      rol: 'SUPERADMIN',
    },
  });
  console.log('Superadmin:', superadmin.email);

  const conjunto = await prisma.conjunto.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      nombre: 'Conjunto Residencial Las Palmas',
      nit: '900123456-7',
      direccion: 'Calle 100 # 20-30',
      ciudad: 'Bogotá',
      telefono: '6014567890',
    },
  });

  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@laspalmas.local' },
    update: {},
    create: {
      nombre: 'Administrador Las Palmas',
      email: 'admin@laspalmas.local',
      passwordHash: await bcrypt.hash('Admin123*', 10),
      rol: 'ADMIN',
      conjuntoId: conjunto.id,
    },
  });
  console.log('Admin:', admin.email, '/ Admin123*');

  const torre = await prisma.torre.create({
    data: { conjuntoId: conjunto.id, nombre: 'Torre A' },
  });
  await prisma.apartamento.create({
    data: {
      conjuntoId: conjunto.id,
      torreId: torre.id,
      numero: '101',
      nombreTitular: 'Juan Pérez',
      telefono: '3001234567',
      cedula: '79123456',
    },
  });

  console.log('Seed completado.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
