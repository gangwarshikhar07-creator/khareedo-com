import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { seedCatalogIdempotent } from './catalog120.js';

/**
 * Duplicate-free catalog seed script.
 * Usage: npm run seed:catalog
 * Preserves all existing users, orders, carts, wishlists, and payments.
 */
async function main() {
  try {
    await connectDB();
    const result = await seedCatalogIdempotent();
    console.log('\n✅ Khareedo.com 120-product catalog synced (duplicate-free)!');
    console.log('------------------------------------------------------------');
    console.log(`Categories upserted : ${result.categoriesUpserted}`);
    console.log(`Products inserted   : ${result.productsInserted}`);
    console.log(`Products updated    : ${result.productsUpdated}`);
    console.log(`Total active in DB  : ${result.totalProductsInDb}`);
    console.log('------------------------------------------------------------');
  } catch (error) {
    console.error('❌ Catalog seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
