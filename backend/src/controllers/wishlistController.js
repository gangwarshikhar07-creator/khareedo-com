import { Wishlist } from '../models/Wishlist.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { isValidObjectId } from '../utils/validators.js';

async function getPopulatedWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: 'name slug brand images mrp price discountPercent ratingsAverage ratingsCount stock isActive category',
    populate: { path: 'category', select: 'name slug' },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }

  return wishlist.products.filter((p) => p && p.isActive);
}

export const getWishlist = asyncHandler(async (req, res) => {
  const products = await getPopulatedWishlist(req.user._id);
  res.json({ success: true, products });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!isValidObjectId(productId)) {
    throw new ApiError(400, 'Invalid product ID.');
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  const exists = wishlist.products.some((id) => String(id) === String(productId));
  let action;

  if (exists) {
    wishlist.products = wishlist.products.filter((id) => String(id) !== String(productId));
    action = 'removed';
  } else {
    wishlist.products.unshift(productId);
    action = 'added';
  }

  await wishlist.save();
  const products = await getPopulatedWishlist(req.user._id);

  res.json({
    success: true,
    action,
    message:
      action === 'added'
        ? `Saved "${product.name}" to your wishlist.`
        : `Removed "${product.name}" from your wishlist.`,
    products,
  });
});
