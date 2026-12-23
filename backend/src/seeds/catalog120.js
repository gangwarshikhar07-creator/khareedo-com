import { Category, slugifyText } from '../models/Category.js';
import { Product } from '../models/Product.js';
import { CATALOG_CATEGORIES, CATALOG_PART_1 } from './catalogPart1.js';
import { CATALOG_PART_2 } from './catalogPart2.js';

export { CATALOG_CATEGORIES };
export const CATALOG_PRODUCTS = [...CATALOG_PART_1, ...CATALOG_PART_2];

/**
 * Safely seeds all 12 categories and 120 unique products using upsert by slug/SKU.
 * - Avoids duplicates even when executed multiple times.
 * - Preserves all existing users, orders, payments, carts, wishlists, and reviews.
 */
export async function seedCatalogIdempotent() {
  const categoryMap = {};
  let categoriesUpserted = 0;

  for (const rawCat of CATALOG_CATEGORIES) {
    const slug = slugifyText(rawCat.name);
    const catDoc = await Category.findOneAndUpdate(
      { slug },
      {
        $set: {
          name: rawCat.name,
          slug,
          description: rawCat.description,
          image: rawCat.image,
          isActive: true,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    categoryMap[slug] = catDoc._id;
    categoriesUpserted += 1;
  }

  let productsInserted = 0;
  let productsUpdated = 0;

  for (const item of CATALOG_PRODUCTS) {
    const categoryId = categoryMap[item.cat];
    if (!categoryId) {
      throw new Error(`Missing category slug "${item.cat}" for product ${item.sku}`);
    }

    const mrp = Math.max(Number(item.mrp) || Number(item.price), Number(item.price));
    const price = Number(item.price);
    const discountPercent = Math.round(((mrp - price) / mrp) * 100);
    const slug = `${slugifyText(item.name)}-${item.sku.toLowerCase()}`;

    const result = await Product.findOneAndUpdate(
      { sku: item.sku },
      {
        $set: {
          name: item.name,
          slug,
          sku: item.sku,
          brand: item.brand,
          category: categoryId,
          subcategory: item.sub,
          description: item.desc,
          highlights: [
            `Genuine ${item.brand} product with K-Assured quality check`,
            `Category: ${item.sub} • ${discountPercent}% off MRP`,
            'Fast Express Delivery & easy cancellation support',
          ],
          specifications: [
            { key: 'Brand', value: item.brand },
            { key: 'Subcategory', value: item.sub },
            { key: 'SKU', value: item.sku },
            { key: 'Availability', value: item.stock > 0 ? 'In Stock' : 'Out of Stock' },
          ],
          images: [item.img],
          mrp,
          price,
          discountPercent,
          stock: item.stock,
          lowStockThreshold: 8,
          ratingsAverage: item.rating,
          ratingsCount: item.reviews,
          soldCount: Math.max(item.reviews, Math.round(item.reviews * 1.4)),
          isTrending: Boolean(item.trending),
          isBestSeller: Boolean(item.best),
          isFeatured: Boolean(item.featured),
          isActive: true,
        },
      },
      { new: false, upsert: true, setDefaultsOnInsert: true }
    );

    if (result) {
      productsUpdated += 1;
    } else {
      productsInserted += 1;
    }
  }

  const totalProductsInDb = await Product.countDocuments({ isActive: true });
  const totalCategoriesInDb = await Category.countDocuments({ isActive: true });

  return {
    categoriesUpserted,
    productsInserted,
    productsUpdated,
    catalogCount: CATALOG_PRODUCTS.length,
    totalCategoriesInDb,
    totalProductsInDb,
  };
}
