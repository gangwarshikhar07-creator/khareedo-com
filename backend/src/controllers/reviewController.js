import mongoose from 'mongoose';
import { Review } from '../models/Review.js';
import { Product } from '../models/Product.js';
import { Order } from '../models/Order.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

async function recalculateProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: Math.round(stats[0].avgRating * 10) / 10,
      ratingsCount: stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: 0,
      ratingsCount: 0,
    });
  }
}

export const getProductReviews = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const reviews = await Review.find({ product: productId })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .lean();

  // Compute star distribution (5 -> 1)
  const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  for (const r of reviews) {
    distribution[r.rating] = (distribution[r.rating] || 0) + 1;
  }

  res.json({
    success: true,
    reviews,
    distribution,
  });
});

export const upsertReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const numericRating = Number(rating);
  if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new ApiError(400, 'Please select a star rating between 1 and 5.');
  }
  if (!title || String(title).trim().length < 3) {
    throw new ApiError(400, 'Review title must be at least 3 characters.');
  }
  if (!comment || String(comment).trim().length < 10) {
    throw new ApiError(400, 'Please write at least 10 characters in your review.');
  }

  // Check if user actually purchased this product for the Verified Buyer badge
  const purchasedOrder = await Order.findOne({
    user: req.user._id,
    'items.product': product._id,
    orderStatus: { $in: ['Confirmed', 'Shipped', 'Delivered'] },
  }).lean();

  const review = await Review.findOneAndUpdate(
    { product: product._id, user: req.user._id },
    {
      rating: numericRating,
      title: String(title).trim(),
      comment: String(comment).trim(),
      isVerifiedPurchase: Boolean(purchasedOrder),
    },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).populate('user', 'name');

  await recalculateProductRating(product._id);

  res.status(201).json({
    success: true,
    message: 'Thank you! Your review has been saved.',
    review,
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const { productId, reviewId } = req.params;
  const review = await Review.findOne({ _id: reviewId, product: productId });

  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only delete your own review.');
  }

  await review.deleteOne();
  await recalculateProductRating(productId);

  res.json({
    success: true,
    message: 'Review deleted successfully.',
  });
});
