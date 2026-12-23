import mongoose from 'mongoose';

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id) && String(new mongoose.Types.ObjectId(id)) === String(id);
}

export function isValidEmail(email) {
  return typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email.trim());
}

export function isValidPhone(phone) {
  return typeof phone === 'string' && /^[+]?[0-9\s-]{10,15}$/.test(phone.trim());
}

export function sanitizePositiveInt(value, fallback = 1, min = 1, max = 100) {
  const num = Number.parseInt(value, 10);
  if (Number.isNaN(num)) return fallback;
  return Math.min(Math.max(num, min), max);
}

export function validateAddressPayload(address = {}) {
  const required = [
    ['fullName', 'Recipient full name'],
    ['phone', 'Phone number'],
    ['street', 'Street address'],
    ['city', 'City'],
    ['state', 'State'],
    ['postalCode', 'PIN/Postal code'],
  ];

  const missing = required
    .filter(([field]) => !address[field] || !String(address[field]).trim())
    .map(([, label]) => label);

  if (missing.length > 0) {
    return `Missing required address fields: ${missing.join(', ')}`;
  }

  if (!isValidPhone(address.phone)) {
    return 'Please enter a valid 10-digit phone number.';
  }

  if (!/^[0-9]{5,10}$/.test(String(address.postalCode).trim())) {
    return 'Please enter a valid PIN/Postal code.';
  }

  return null;
}

export function escapeRegex(text) {
  return String(text || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
