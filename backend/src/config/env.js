import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/khareedo',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'khareedo_dev_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  razorpayKeyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
  razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
  upiId: (process.env.UPI_ID || '').trim(),
  upiPayeeName: (process.env.UPI_PAYEE_NAME || 'Khareedo.com').trim(),
  upiQrImageUrl: (process.env.UPI_QR_IMAGE_URL || '').trim(),
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@khareedo.com',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'Admin@123',
  seedCustomerEmail: process.env.SEED_CUSTOMER_EMAIL || 'customer@khareedo.com',
  seedCustomerPassword: process.env.SEED_CUSTOMER_PASSWORD || 'Customer@123',
};

export function isRazorpayConfigured() {
  return Boolean(
    env.razorpayKeyId &&
      env.razorpayKeySecret &&
      !env.razorpayKeyId.includes('your_key_id') &&
      !env.razorpayKeySecret.includes('your_razorpay')
  );
}

export function isUpiConfigured() {
  return Boolean((env.upiId && env.upiId.includes('@')) || env.upiQrImageUrl);
}
