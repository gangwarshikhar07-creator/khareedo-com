import app from './app.js';
import { connectDB } from './config/db.js';
import { env, isRazorpayConfigured } from './config/env.js';

async function startServer() {
  try {
    await connectDB();
    app.listen(env.port, '0.0.0.0', () => {
      console.log(`Khareedo.com API listening on port ${env.port}`);
      console.log(`Allowed frontend origin: ${env.clientUrl}`);
      console.log(
        `Razorpay Test Mode: ${
          isRazorpayConfigured() ? 'Configured' : 'Not configured (COD active)'
        }`
      );
    });
  } catch (error) {
    console.error('Failed to start Khareedo.com server:', error.message);
    process.exit(1);
  }
}

startServer();
