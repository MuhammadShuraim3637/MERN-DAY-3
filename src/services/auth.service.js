const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');

const prisma = require('../config/prisma');
const AppError = require('../utils/appError');
const hashToken = require('../utils/hashToken');
const sendEmail = require('../utils/sendEmail');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateTokens');

// Password ko response se hamesha nikaal dete hain - kabhi client ko nahi bhejte
const sanitizeUser = (user) => {
  const { password, refreshTokenHash, twoFactorSecret, passwordResetTokenHash, ...safeUser } = user;
  return safeUser;
};

// ==================== REGISTER ====================
const registerUser = async ({ name, email, password }) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await prisma.user.create({
    data: { name, email, password: hashedPassword },
  });

  return sanitizeUser(newUser);
};

// ==================== LOGIN (Step 1) ====================
const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  // Security: generic message - "user nahi mila" aur "password galat" mein farak mat batao
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);
  if (!isPasswordCorrect) {
    throw new AppError('Invalid email or password', 401);
  }

  // ---- Agar 2FA enabled hai, seedha login mat karo ----
  // Ek CHHOTI expiry wala "tempToken" do jo sirf 2FA verify karne ke liye use hoga
  if (user.isTwoFactorEnabled) {
    const tempToken = jwt.sign(
      { userId: user.id, purpose: '2fa-pending' },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: '5m' }
    );
    return { requiresTwoFactor: true, tempToken };
  }

  // ---- Agar 2FA nahi hai, seedha final tokens do ----
  return await issueTokens(user);
};

// ==================== LOGIN (Step 2 - 2FA Verify) ====================
const verifyLogin2FA = async ({ tempToken, code }) => {
  let decoded;
  try {
    decoded = jwt.verify(tempToken, process.env.JWT_ACCESS_SECRET);
  } catch (error) {
    throw new AppError('2FA session expired, please log in again', 401);
  }

  if (decoded.purpose !== '2fa-pending') {
    throw new AppError('Invalid token', 401);
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
  if (!user || !user.twoFactorSecret) {
    throw new AppError('2FA not set up for this account', 400);
  }

  const isCodeValid = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token: code,
    window: 1, // 30-sec clock drift allow karta hai (thodi der aage/peeche bhi chalega)
  });

  if (!isCodeValid) {
    throw new AppError('Invalid or expired 2FA code', 401);
  }

  return await issueTokens(user);
};

// ---- Helper: access + refresh token banake, refresh ko DB mein (hashed) save karta hai ----
const issueTokens = async (user) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash: hashToken(refreshToken) },
  });

  return { user: sanitizeUser(user), accessToken, refreshToken };
};

// ==================== REFRESH ACCESS TOKEN ====================
const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new AppError('Refresh token missing', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (error) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.userId } });

  // DB mein saved hash se match karo - taake logout ho chuka / revoke hua token na chale
  if (!user || user.refreshTokenHash !== hashToken(refreshToken)) {
    throw new AppError('Invalid refresh token', 401);
  }

  const newAccessToken = generateAccessToken(user);
  return { accessToken: newAccessToken };
};

// ==================== GET CURRENT USER ====================
const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return sanitizeUser(user);
};

// ==================== LOGOUT ====================
const logoutUser = async (userId) => {
  // Refresh token ko DB se hata do - ab wo token dobara kaam nahi karega
  await prisma.user.update({
    where: { id: userId },
    data: { refreshTokenHash: null },
  });
};

// ==================== FORGOT PASSWORD ====================
const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({ where: { email } });

  // Security: chahe user mile ya na mile, SAME success message do
  // (warna attacker pata laga sakta hai kaunse emails registered hain)
  if (!user) {
    return;
  }

  // Random raw token banao (user ko email mein ye milega)
  const rawToken = crypto.randomBytes(32).toString('hex');

  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordResetTokenHash: hashToken(rawToken), // DB mein sirf HASH save hota hai
      passwordResetExpires: new Date(Date.now() + 15 * 60 * 1000), // 15 min valid
    },
  });

  const resetLink = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;

  await sendEmail({
    to: user.email,
    subject: 'Password Reset Request',
    html: `<p>Password reset karne ke liye ye link click karein (15 minute valid hai):</p>
           <a href="${resetLink}">${resetLink}</a>`,
  });
};

// ==================== RESET PASSWORD ====================
const resetPassword = async (rawToken, newPassword) => {
  const tokenHash = hashToken(rawToken);

  const user = await prisma.user.findFirst({
    where: {
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: { gt: new Date() }, // expire nahi hona chahiye
    },
  });

  if (!user) {
    throw new AppError('Reset link is invalid or has expired', 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      passwordResetTokenHash: null,
      passwordResetExpires: null,
      refreshTokenHash: null, // security: saare purane sessions bhi logout kar do
    },
  });
};

// ==================== 2FA SETUP (Step 1 - QR Code Generate) ====================
const setupTwoFactor = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  const secret = speakeasy.generateSecret({
    name: `MERN-Auth-App (${user.email})`, // authenticator app mein isi naam se dikhega
  });

  // Secret ko abhi DB mein save kar dete hain, lekin isTwoFactorEnabled abhi false hi rahega
  // jab tak user verify na kar le (taake QR scan kiye bina koi accidentally lock na ho jaye)
  await prisma.user.update({
    where: { id: userId },
    data: { twoFactorSecret: secret.base32 },
  });

  const qrCodeImageUrl = await qrcode.toDataURL(secret.otpauth_url);

  return { qrCodeImageUrl, manualEntryKey: secret.base32 };
};

// ==================== 2FA SETUP (Step 2 - Verify & Enable) ====================
const verifyAndEnableTwoFactor = async (userId, code) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user.twoFactorSecret) {
    throw new AppError('Please start 2FA setup first', 400);
  }

  const isValid = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token: code,
    window: 1,
  });

  if (!isValid) {
    throw new AppError('Invalid code. Please try again.', 400);
  }

  await prisma.user.update({
    where: { id: userId },
    data: { isTwoFactorEnabled: true },
  });
};

// ==================== 2FA DISABLE ====================
const disableTwoFactor = async (userId) => {
  await prisma.user.update({
    where: { id: userId },
    data: { isTwoFactorEnabled: false, twoFactorSecret: null },
  });
};

module.exports = {
  registerUser,
  loginUser,
  verifyLogin2FA,
  refreshAccessToken,
  getCurrentUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  setupTwoFactor,
  verifyAndEnableTwoFactor,
  disableTwoFactor,
};
