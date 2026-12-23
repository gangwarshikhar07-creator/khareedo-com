import mongoose from 'mongoose';

// Payment ledger: intentionally NEVER stores raw card numbers, CVVs, or bank secrets.
const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    method: {
      type: String,
      enum: ['RAZORPAY', 'COD', 'UPI_QR'],
      required: true,
    },
    provider: {
      type: String,
      enum: ['razorpay', 'cod', 'upi_qr'],
      required: true,
    },
    upiTransactionId: {
      type: String,
      default: '',
      trim: true,
    },
    razorpayOrderId: {
      type: String,
      default: '',
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      default: '',
    },
    razorpaySignature: {
      type: String,
      default: '',
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    status: {
      type: String,
      enum: ['created', 'captured', 'failed', 'refunded'],
      default: 'created',
    },
    failureReason: {
      type: String,
      default: '',
    },
    verifiedAt: Date,
  },
  { timestamps: true }
);

export const Payment = mongoose.model('Payment', paymentSchema);
