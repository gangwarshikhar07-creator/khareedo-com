import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { isValidEmail } from '../utils/validators.js';
import {
  clearAuthCookie,
  generatePasswordResetToken,
  hashResetToken,
  setAuthCookie,
  signAuthToken,
} from '../services/tokenService.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  if (!name || String(name).trim().length < 2) {
    throw new ApiError(400, 'Please enter your full name (at least 2 characters).');
  }
  if (!isValidEmail(email)) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }
  if (!password || String(password).length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long.');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists. Please sign in.');
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
    phone: phone ? String(phone).trim() : '',
    role: 'customer',
  });

  const token = signAuthToken(user._id);
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created successfully! Welcome to Khareedo.com.',
    token,
    user: user.toSafeObject(),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!isValidEmail(email) || !password) {
    throw new ApiError(400, 'Please enter both a valid email address and password.');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.matchPassword(String(password)))) {
    throw new ApiError(401, 'Invalid email or password. Please try again.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  }

  const token = signAuthToken(user._id);
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: `Welcome back, ${user.name}!`,
    token,
    user: user.toSafeObject(),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({
    success: true,
    message: 'You have been signed out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!isValidEmail(email)) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  // Return a generic message if not found to prevent email enumeration
  if (!user) {
    return res.json({
      success: true,
      message: 'If an account exists with that email, a password reset link has been generated.',
    });
  }

  const { rawToken, hashedToken, expiresAt } = generatePasswordResetToken();
  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpire = expiresAt;
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrl}/reset-password/${rawToken}`;

  // In development/college demo mode (no SMTP configured), return preview URL
  return res.json({
    success: true,
    message: 'Password reset link generated! It expires in 30 minutes.',
    ...(env.nodeEnv !== 'production' ? { devResetUrl: resetUrl } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!token) {
    throw new ApiError(400, 'Password reset token is missing.');
  }
  if (!password || String(password).length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters long.');
  }

  const hashedToken = hashResetToken(token);
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: new Date() },
  }).select('+resetPasswordToken +resetPasswordExpire');

  if (!user) {
    throw new ApiError(400, 'This reset link is invalid or has expired. Please request a new one.');
  }

  user.password = String(password);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const authToken = signAuthToken(user._id);
  setAuthCookie(res, authToken);

  res.json({
    success: true,
    message: 'Your password has been reset successfully.',
    token: authToken,
    user: user.toSafeObject(),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Please provide both current and new passwords.');
  }
  if (String(newPassword).length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters long.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.matchPassword(String(currentPassword)))) {
    throw new ApiError(401, 'Your current password is incorrect.');
  }

  user.password = String(newPassword);
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});
