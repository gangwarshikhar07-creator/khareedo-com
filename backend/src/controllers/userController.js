import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { validateAddressPayload, isValidPhone } from '../utils/validators.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);

  if (name !== undefined) {
    if (String(name).trim().length < 2) {
      throw new ApiError(400, 'Name must be at least 2 characters long.');
    }
    user.name = String(name).trim();
  }

  if (phone !== undefined) {
    if (String(phone).trim() && !isValidPhone(String(phone).trim())) {
      throw new ApiError(400, 'Please enter a valid 10-digit phone number.');
    }
    user.phone = String(phone).trim();
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    user: user.toSafeObject(),
  });
});

export const getAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({
    success: true,
    addresses: user.addresses,
  });
});

export const addAddress = asyncHandler(async (req, res) => {
  const validationError = validateAddressPayload(req.body);
  if (validationError) {
    throw new ApiError(400, validationError);
  }

  const user = await User.findById(req.user._id);
  const makeDefault = Boolean(req.body.isDefault) || user.addresses.length === 0;

  if (makeDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  user.addresses.push({
    label: ['Home', 'Work', 'Other'].includes(req.body.label) ? req.body.label : 'Home',
    fullName: String(req.body.fullName).trim(),
    phone: String(req.body.phone).trim(),
    street: String(req.body.street).trim(),
    landmark: String(req.body.landmark || '').trim(),
    city: String(req.body.city).trim(),
    state: String(req.body.state).trim(),
    postalCode: String(req.body.postalCode).trim(),
    country: String(req.body.country || 'India').trim(),
    isDefault: makeDefault,
  });

  await user.save();

  res.status(201).json({
    success: true,
    message: 'Address added successfully.',
    addresses: user.addresses,
    user: user.toSafeObject(),
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.params;
  const user = await User.findById(req.user._id);
  const target = user.addresses.id(addressId);

  if (!target) {
    throw new ApiError(404, 'Address not found.');
  }

  const merged = {
    fullName: req.body.fullName ?? target.fullName,
    phone: req.body.phone ?? target.phone,
    street: req.body.street ?? target.street,
    landmark: req.body.landmark ?? target.landmark,
    city: req.body.city ?? target.city,
    state: req.body.state ?? target.state,
    postalCode: req.body.postalCode ?? target.postalCode,
    country: req.body.country ?? target.country,
    label: req.body.label ?? target.label,
  };

  const validationError = validateAddressPayload(merged);
  if (validationError) {
    throw new ApiError(400, validationError);
  }

  Object.assign(target, {
    label: ['Home', 'Work', 'Other'].includes(merged.label) ? merged.label : 'Home',
    fullName: String(merged.fullName).trim(),
    phone: String(merged.phone).trim(),
    street: String(merged.street).trim(),
    landmark: String(merged.landmark || '').trim(),
    city: String(merged.city).trim(),
    state: String(merged.state).trim(),
    postalCode: String(merged.postalCode).trim(),
    country: String(merged.country || 'India').trim(),
  });

  if (req.body.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = String(addr._id) === String(addressId);
    });
  }

  await user.save();

  res.json({
    success: true,
    message: 'Address updated successfully.',
    addresses: user.addresses,
    user: user.toSafeObject(),
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.params;
  const user = await User.findById(req.user._id);
  const target = user.addresses.id(addressId);

  if (!target) {
    throw new ApiError(404, 'Address not found.');
  }

  const wasDefault = target.isDefault;
  target.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();

  res.json({
    success: true,
    message: 'Address deleted successfully.',
    addresses: user.addresses,
    user: user.toSafeObject(),
  });
});

export const setDefaultAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.params;
  const user = await User.findById(req.user._id);
  const target = user.addresses.id(addressId);

  if (!target) {
    throw new ApiError(404, 'Address not found.');
  }

  user.addresses.forEach((addr) => {
    addr.isDefault = String(addr._id) === String(addressId);
  });

  await user.save();

  res.json({
    success: true,
    message: 'Default shipping address updated.',
    addresses: user.addresses,
    user: user.toSafeObject(),
  });
});
