import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getProductByIdOrSlug,
  getProducts,
  getSearchSuggestions,
  updateProduct,
} from '../controllers/productController.js';
import {
  deleteReview,
  getProductReviews,
  upsertReview,
} from '../controllers/reviewController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getProducts);
router.get('/suggestions', getSearchSuggestions);
router.get('/:idOrSlug', getProductByIdOrSlug);

// Product reviews
router.get('/:productId/reviews', getProductReviews);
router.post('/:productId/reviews', protect, upsertReview);
router.delete('/:productId/reviews/:reviewId', protect, deleteReview);

// Admin product CRUD
router.post('/', protect, adminOnly, createProduct);
router.put('/:id', protect, adminOnly, updateProduct);
router.delete('/:id', protect, adminOnly, deleteProduct);

export default router;
