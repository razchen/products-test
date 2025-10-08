import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Product } from '../product/entities/product.entity';

const FIXED_PRODUCTS: Array<
  Pick<Product, 'name' | 'description' | 'price' | 'stock'>
> = [
  {
    name: 'Trail Backpack 30L',
    description: 'Durable daypack for hikes',
    price: 7999,
    stock: 12,
  },
  {
    name: 'Insulated Water Bottle 1L',
    description: 'Keeps drinks cold 24h',
    price: 2450,
    stock: 50,
  },
  {
    name: 'Merino Tee',
    description: 'Breathable base layer',
    price: 3900,
    stock: 30,
  },
  {
    name: 'Titanium Spork',
    description: 'Ultralight utensil',
    price: 1200,
    stock: 200,
  },
  {
    name: 'Compact Stove',
    description: 'Isobutane canister stove',
    price: 2999,
    stock: 8,
  },
  {
    name: 'Headlamp 300',
    description: 'USB-C rechargeable headlamp',
    price: 3499,
    stock: 25,
  },
  {
    name: 'Down Quilt 20°F',
    description: '850-fill, 3-season quilt',
    price: 21900,
    stock: 5,
  },
  {
    name: 'Carbon Trekking Poles',
    description: 'Flick-lock, 110–150cm',
    price: 12900,
    stock: 14,
  },
  {
    name: 'Microfiber Towel L',
    description: 'Quick-dry travel towel',
    price: 1750,
    stock: 60,
  },
  {
    name: 'Camp Mug',
    description: 'Double-wall stainless mug',
    price: 1800,
    stock: 40,
  },
];

async function bootstrap() {
  // Use app context so we don't start the HTTP server
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });

  try {
    const repo = app.get<Repository<Product>>(getRepositoryToken(Product));

    for (const row of FIXED_PRODUCTS) {
      // "manual upsert" by name (no unique index required)
      const existing = await repo.findOne({ where: { name: row.name } });

      if (existing) {
        // preserve createdAt; update other fields
        await repo.save({
          ...existing,
          description: row.description,
          price: row.price,
          stock: row.stock,
          // updatedAt will auto-update via @UpdateDateColumn
        });
      } else {
        await repo.save(repo.create(row));
      }
    }

    const total = await repo.count();
    console.log(`Seed complete. Total products in DB: ${total}`);
  } catch (e) {
    console.error('Seed error:', e);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

bootstrap();
