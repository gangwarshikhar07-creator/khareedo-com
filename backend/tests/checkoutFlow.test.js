import test from 'node:test';
import assert from 'node:assert/strict';
import { reserveInventory, restoreInventory } from '../src/services/inventoryService.js';

/**
 * Lightweight in-memory mock of a Mongoose Product model to test
 * atomic stock decrement and automatic rollback on insufficient stock.
 */
function createMockProductModel(initialProducts) {
  const store = new Map(initialProducts.map((p) => [p._id, { ...p }]));

  return {
    store,
    async findOneAndUpdate(filter, update) {
      const product = store.get(filter._id);
      if (!product || !product.isActive) return null;
      if (product.stock < filter.stock.$gte) return null;

      product.stock += update.$inc.stock;
      product.soldCount += update.$inc.soldCount;
      return { ...product };
    },
    async findByIdAndUpdate(id, update) {
      const product = store.get(id);
      if (!product) return null;
      product.stock += update.$inc.stock;
      product.soldCount += update.$inc.soldCount;
      return { ...product };
    },
  };
}

test('reserves inventory for all items when sufficient stock exists', async () => {
  const mockModel = createMockProductModel([
    { _id: 'p1', name: 'Headphones', isActive: true, stock: 10, soldCount: 5 },
    { _id: 'p2', name: 'Sneakers', isActive: true, stock: 4, soldCount: 2 },
  ]);

  const reserved = await reserveInventory(
    [
      { product: 'p1', name: 'Headphones', quantity: 2 },
      { product: 'p2', name: 'Sneakers', quantity: 3 },
    ],
    mockModel
  );

  assert.equal(reserved.length, 2);
  assert.equal(mockModel.store.get('p1').stock, 8);
  assert.equal(mockModel.store.get('p1').soldCount, 7);
  assert.equal(mockModel.store.get('p2').stock, 1);
  assert.equal(mockModel.store.get('p2').soldCount, 5);
});

test('rolls back earlier decrements if a later item has insufficient stock', async () => {
  const mockModel = createMockProductModel([
    { _id: 'p1', name: 'Headphones', isActive: true, stock: 10, soldCount: 5 },
    { _id: 'p2', name: 'Limited Laptop', isActive: true, stock: 1, soldCount: 9 },
  ]);

  await assert.rejects(
    () =>
      reserveInventory(
        [
          { product: 'p1', name: 'Headphones', quantity: 3 },
          { product: 'p2', name: 'Limited Laptop', quantity: 2 },
        ],
        mockModel
      ),
    /Limited Laptop/
  );

  // p1 MUST be rolled back to its original stock and sold count!
  assert.equal(mockModel.store.get('p1').stock, 10);
  assert.equal(mockModel.store.get('p1').soldCount, 5);
  assert.equal(mockModel.store.get('p2').stock, 1);
  assert.equal(mockModel.store.get('p2').soldCount, 9);
});

test('restores inventory accurately upon order cancellation', async () => {
  const mockModel = createMockProductModel([
    { _id: 'p1', name: 'Smartwatch', isActive: true, stock: 4, soldCount: 12 },
  ]);

  await restoreInventory([{ product: 'p1', quantity: 2 }], mockModel);
  assert.equal(mockModel.store.get('p1').stock, 6);
  assert.equal(mockModel.store.get('p1').soldCount, 10);
});
