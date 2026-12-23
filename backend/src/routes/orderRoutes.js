import { Router } from 'express';
import {
  cancelOrder,
  createOrder,
  getMyOrders,
  getOrderById,
  getPaymentConfig,
  recordPaymentFailure,
  verifyRazorpayPayment,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/payment-config', getPaymentConfig);

router.use(protect);
router.post('/checkout', createOrder);
router.post('/verify-payment', verifyRazorpayPayment);
router.post('/:orderId/payment-failed', recordPaymentFailure);
router.get('/my-orders', getMyOrders);
router.get('/:orderId', getOrderById);
router.post('/:orderId/cancel', cancelOrder);

export default router;
