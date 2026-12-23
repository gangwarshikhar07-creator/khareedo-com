import { Router } from 'express';
import {
  getAllOrders,
  getAllUsers,
  getDashboardStats,
  updateInventoryStock,
  updateOrderStatus,
  updateUserAccess,
} from '../controllers/adminController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, adminOnly);
router.get('/stats', getDashboardStats);
router.get('/orders', getAllOrders);
router.patch('/orders/:orderId/status', updateOrderStatus);
router.get('/users', getAllUsers);
router.patch('/users/:userId', updateUserAccess);
router.patch('/inventory/:productId', updateInventoryStock);

export default router;
