import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { Product } from './models/Product.js';
import { runSeedData } from './seeds/seed.js';
import { seedCatalogIdempotent } from './seeds/catalog120.js';

const app = express();

// Required on Render / reverse proxies so rate limiting and secure cookies work accurately
app.set('trust proxy', 1);

// Security headers (crossOriginResourcePolicy disabled so frontend can load API cleanly)
app.use(helmet({ crossOriginResourcePolicy: false }));

// CORS allowing credentials (HTTP-only auth cookie) from frontend origin(s)
// Automatically trims whitespace and trailing slashes to prevent common deployment typos
const allowedOrigins = env.clientUrl
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Rate limiting on auth endpoints to guard against brute-force attempts
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please wait a moment and try again.' },
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

// Root status route (friendly response when opening the backend URL directly)
app.get('/', (_req, res) => {
  res.json({
    success: true,
    service: 'Khareedo.com API',
    status: 'running',
    health: '/api/health',
  });
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'Khareedo.com API',
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// Safe one-click browser seed endpoint (for Render Free Plan where Shell is unavailable)
// Only runs when secret key matches AND database is empty (or ?reset=yes is passed intentionally)
app.get('/api/seed-init', async (req, res, next) => {
  try {
    const expectedKey = process.env.SEED_SECRET || 'khareedo-init-2026';
    if (req.query.key !== expectedKey) {
      return res.status(403).json({ success: false, message: 'Invalid seed key.' });
    }

    const existingCount = await Product.countDocuments();
    if (existingCount > 0 && req.query.reset !== 'yes') {
      return res.json({
        success: true,
        alreadySeeded: true,
        message: `Database already has ${existingCount} products. Add &reset=yes only if you want to reset demo data.`,
        products: existingCount,
      });
    }

    const summary = await runSeedData();
    return res.json({
      success: true,
      message: 'Khareedo.com seeded successfully with all categories, sneakers, clothing, products, and demo logins!',
      ...summary,
    });
  } catch (err) {
    return next(err);
  }
});

// Duplicate-free catalog expansion route (adds/updates all 12 categories & 120+ unique products)
// Never deletes existing users, orders, payments, carts, wishlists, or reviews!
app.get('/api/seed-catalog', async (req, res, next) => {
  try {
    const expectedKey = process.env.SEED_SECRET || 'khareedo-init-2026';
    if (req.query.key !== expectedKey) {
      return res.status(403).json({ success: false, message: 'Invalid seed key.' });
    }

    const summary = await seedCatalogIdempotent();
    return res.json({
      success: true,
      message: `Catalog synced without duplicates! ${summary.totalProductsInDb} active products available across ${summary.totalCategoriesInDb} categories.`,
      ...summary,
    });
  } catch (err) {
    return next(err);
  }
});

// Mount REST API routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// 404 & global error handling
app.use(notFound);
app.use(errorHandler);

export default app;
