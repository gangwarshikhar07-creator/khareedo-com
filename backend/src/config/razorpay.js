import Razorpay from 'razorpay';
import { env, isRazorpayConfigured } from './env.js';

let razorpayClient = null;

/**
 * Lazily initializes and returns the Razorpay SDK client.
 * Returns null if Test Mode API keys are not configured yet.
 */
export function getRazorpayClient() {
  if (!isRazorpayConfigured()) {
    return null;
  }
  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }
  return razorpayClient;
}
