import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { canonicalizeEmail, findUserByEmail } from '../utils/emailUtils.js';
import { getCookieOptions, signToken } from '../utils/jwt.js';

const isConfiguredAdminEmail = (email) => {
  const raw = process.env.ADMIN_EMAILS || '';
  const target = canonicalizeEmail(email);
  const adminList = raw
    .split(',')
    .map((e) => canonicalizeEmail(e))
    .filter(Boolean);
  return adminList.includes(target);
};

const sendAuthResponse = (res, statusCode, user, message) => {
  const token = signToken(user._id);
  res.cookie('enera_token', token, getCookieOptions());
  res.status(statusCode).json({
    success: true,
    message,
    user: user.toSafeObject(),
  });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await findUserByEmail(email);
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  // Only allow admin role if the email is explicitly configured in server ADMIN_EMAILS
  const role = isConfiguredAdminEmail(email) ? 'admin' : 'user';
  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  sendAuthResponse(res, 201, user, 'Welcome to Enera! Your account has been created.');
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await findUserByEmail(email, { includePassword: true });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (isConfiguredAdminEmail(user.email) && user.role !== 'admin') {
    user.role = 'admin';
    await user.save();
  }

  sendAuthResponse(res, 200, user, 'Logged in successfully.');
});

export const logout = asyncHandler(async (req, res) => {
  const options = getCookieOptions();
  res.clearCookie('enera_token', {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: '/',
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (address && typeof address === 'object') {
    user.address = {
      street: address.street ?? user.address?.street ?? '',
      city: address.city ?? user.address?.city ?? '',
      state: address.state ?? user.address?.state ?? '',
      postalCode: address.postalCode ?? user.address?.postalCode ?? '',
      country: address.country ?? user.address?.country ?? 'India',
    };
  }

  // Note: role and email cannot be escalated via profile updates
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: user.toSafeObject(),
  });
});
