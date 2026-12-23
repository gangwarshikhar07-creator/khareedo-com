import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Atomically reserves/decrements stock for every item in an order.
 * Uses conditional MongoDB updates (`stock >= quantity`) so concurrent checkouts
 * can never oversell inventory. If any item fails, all previous decrements in
 * this batch are automatically rolled back!
 */
export async function reserveInventory(items, ProductModel = Product) {
  const reserved = [];

  for (const item of items) {
    const productId = item.product;
    const qty = Number(item.quantity);

    const updated = await ProductModel.findOneAndUpdate(
      { _id: productId, isActive: true, stock: { $gte: qty } },
      { $inc: { stock: -qty, soldCount: qty } },
      { new: true }
    );

    if (!updated) {
      // Roll back items already decremented earlier in this loop
      await restoreInventory(reserved, ProductModel);
      throw new ApiError(
        409,
        `Sorry, "${item.name || 'one of the products'}" no longer has ${qty} unit(s) in stock.`
      );
    }

    reserved.push({ product: productId, quantity: qty });
  }

  return reserved;
}

/**
 * Restores stock back to products (used on rollback or order cancellation).
 */
export async function restoreInventory(items, ProductModel = Product) {
  for (const item of items) {
    const qty = Number(item.quantity);
    if (!qty || qty <= 0) continue;

    await ProductModel.findByIdAndUpdate(item.product, {
      $inc: { stock: qty, soldCount: -qty },
    });
  }
}
