/**
 * Carta real de Puente de Zardaín (tomada de carta/index.html). Sin bebidas.
 * Se puede ejecutar varias veces: no duplica ni pisa precios ya editados.
 * Admin opcional: SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD (mín. 12) y SEED_ADMIN_PHONE.
 */
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

type Item = [name: string, price: number, description?: string];

const menu: Record<string, Item[]> = {
  Raciones: [
    ['Braviolis', 7.5], ['Huevos rotos con jamón o morcilla', 10], ['Huevos rotos con gulas', 10.5],
    ['Patatas CheeseBacon', 9], ['Queso frito con mermelada', 9.5], ['Oreja a la plancha', 10], ['Callos', 9.5],
    ['Tiras de pollo con ali-oli de chocolate', 9], ['Croquetas de jamón', 8.5], ['Morcilla', 9],
    ['Alitas de pollo', 10], ['Rulo de cabra con cebolla caramelizada', 11], ['Gambas al ajillo', 12.5],
    ['Cazón adobado con ali-oli', 10.5], ['Calamares rebozados', 13.5], ['Sepia a la plancha', 9.5],
    ['Lacón a feira', 19], ['Jamón ibérico', 14.5],
    // "Gambón a la plancha" va a "Consultar" en la carta: no se puede pedir online.
  ],
  Hamburguesas: [
    ['Hamburguesa normal', 5.5, 'Carne, queso, lechuga, tomate y mahonesa'],
    ['Hamburguesa especial', 6.5, 'Carne, queso, bacon, huevo, lechuga, tomate y mahonesa'],
    ['Hamburguesa Lolillo', 7, 'Carne, queso, bacon, champiñones, lechuga, tomate y mahonesa'],
    ['Hamburguesa Zardaín', 7.5, 'Carne, rulo de cabra, bacon, lechuga, tomate y mahonesa'],
    ['Hamburguesa Chispa', 8, 'Carne de ternera aliñada, rulo de cabra, cebolla caramelizada, lechuga, tomate, brava y ali-oli'],
    ['Hamburguesa Chispón', 9.5, 'Atrévete con 220 gr. de nuestra carne especial'],
    ['Hamburguesa vegetariana', 8.5, 'Carne de Heura, queso, lechuga, tomate y mahonesa'],
  ],
  'Bocadillos y montados': [
    ['Pepito de ternera', 6, 'Bocadillo'], ['Serranito andaluz', 8, 'Bocadillo'],
    ['Piripi Sevillano', 6, 'Bocadillo'], ['Campero Malagueño', 6, 'Bocadillo'],
    // [nombre, precio montado, precio bocadillo]
    ...(
      [
        ['Bacon especial', 4.5, 6], ['Oreja con salsa brava', 4.5, 6], ['Jamón ibérico', 5, 6.5],
        ['Calamares con ali-oli', 5.5, 7], ['Pollo, lechuga y mahonesa', 4, 5], ['Bacon', 3.5, 4.5],
        ['Tortilla de patata o francesa', 3.5, 4.5], ['Morcilla', 3.5, 4.5], ['Picadillo de chorizo', 3.5, 4.5],
        ['Lomo', 4, 5], ['Atún, tomate y mahonesa', 3.5, 4.5],
      ] as [string, number, number][]
    ).flatMap(([name, montado, bocadillo]): Item[] => [
      [`${name} (montado)`, montado, 'Montado'],
      [`${name} (bocadillo)`, bocadillo, 'Bocadillo'],
    ]),
  ],
  Tostas: [
    ['Jamón ibérico y salmorejo', 7], ['Salmón, ali-oli y tomate natural', 7], ['Salmón, philadelphia y pepinillos', 7],
    ['Gulas, gambas y ali-oli', 7], ['Mousse, rulo de cabra y cebolla caramelizada', 7],
    ['Espárragos trigueros, queso y jamón ibérico', 7], ['Solomillo de cerdo y torta del Casar', 7],
  ],
  'Sándwiches': [
    ['Sándwich mixto', 3.5], ['Sándwich mixto con huevo', 4.5],
    ['Sándwich Zardaín de pollo', 7, 'York, queso, bacon, pollo, lechuga, tomate y mahonesa'],
    ['Sándwich Zardaín de salmón', 8, 'York, queso, bacon, salmón, huevo, lechuga, tomate y mahonesa'],
    ['Sándwich vegetal', 6],
  ],
  Ensaladas: [
    ['Ensalada mixta', 8], ['Rulo de cabra y bacon crujiente', 10], ['Ventresca con pimientos asados', 10],
    ['Manzana y nueces con miel y mostaza', 10], ['Tomate al Manolillo', 7],
  ],
  'Platos combinados': [['Plato combinado', 8, 'Haz tu propia combinación']],
};

async function main() {
  let created = 0;
  for (const [category, items] of Object.entries(menu)) {
    for (const [name, price, description] of items) {
      if (await prisma.product.findFirst({ where: { name, category } })) continue;
      await prisma.product.create({ data: { name, category, price, description } });
      created++;
    }
  }
  console.log(`Productos creados: ${created}`);

  const { SEED_ADMIN_EMAIL: email, SEED_ADMIN_PASSWORD: password, SEED_ADMIN_PHONE: phone } = process.env;
  if (email && password && phone) {
    if (password.length < 12) throw new Error('SEED_ADMIN_PASSWORD debe tener al menos 12 caracteres');
    await prisma.user.upsert({
      where: { email: email.toLowerCase() },
      update: { role: 'ADMIN' },
      create: {
        email: email.toLowerCase(), phone, name: 'Administrador', role: 'ADMIN',
        password: await bcrypt.hash(password, 12),
      },
    });
    console.log('Administrador listo');
  }
}

main().finally(() => prisma.$disconnect());
