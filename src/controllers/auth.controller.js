const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');

// Refresh token cookie ke options - ek jagah define, sab jagah use
const refreshCookieOptions = {
  httpOnly: true, // JavaScript se access nahi ho sakta - XSS se protection
  secure: process.env.NODE_ENV === 'production', // production mein sirf HTTPS pe jaye
  sameSite: 'strict', // CSRF se protection
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 din (refresh token ki expiry jitna)
};

// ==================== POST /api/auth/register ====================
const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);
  res.status(201).json({
    success: true,
    message: 'Registration successful. Please log in.',
    data: user,
  });
});

// ==================== POST /api/auth/login ====================
const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);

  // Agar 2FA enabled hai, tempToken bhejo - final login abhi nahi hua
  if (result.requiresTwoFactor) {
    return res.status(200).json({
      success: true,
      message: '2FA verification required',
      requiresTwoFactor: true,
      tempToken: result.tempToken,
    });
  }

  // Refresh token -> httpOnly cookie (secure). Access token -> response body.
  res.cookie('refreshToken', result.refreshToken, refreshCookieOptions);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user: result.user, accessToken: result.accessToken },
  });
});

// ==================== POST /api/auth/login/verify-2fa ====================
const verifyLogin2FA = asyncHandler(async (req, res) => {
  const { tempToken, code } = req.body;
  const result = await authService.verifyLogin2FA({ tempToken, code });

  res.cookie('refreshToken', result.refreshToken, refreshCookieOptions);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: { user: result.user, accessToken: result.accessToken },
  });
});

// ==================== POST /api/auth/refresh-token ====================
const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken;
  const result = await authService.refreshAccessToken(token);

  res.status(200).json({
    success: true,
    data: { accessToken: result.accessToken },
  });
});

// ==================== GET /api/auth/me (PROTECTED) ====================
const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.userId);
  res.status(200).json({ success: true, data: user });
});

// ==================== POST /api/auth/logout (PROTECTED) ====================
const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user.userId);

  res.clearCookie('refreshToken', refreshCookieOptions);
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

// ==================== POST /api/auth/forgot-password ====================
const forgotPassword = asyncHandler(async (req, res) => {
  await authService.forgotPassword(req.body.email);

  // Hamesha same message - security best practice (Day 5 mein discuss kiya tha)
  res.status(200).json({
    success: true,
    message: 'If that email is registered, a reset link has been sent.',
  });
});

// ==================== POST /api/auth/reset-password/:token ====================
const resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.params.token, req.body.password);
  res.status(200).json({
    success: true,
    message: 'Password reset successful. Please log in with your new password.',
  });
});

// ==================== POST /api/auth/2fa/setup (PROTECTED) ====================
const setupTwoFactor = asyncHandler(async (req, res) => {
  const result = await authService.setupTwoFactor(req.user.userId);
  res.status(200).json({
    success: true,
    message: 'Scan this QR code with Google Authenticator or Authy',
    data: result,
  });
});

// ==================== POST /api/auth/2fa/verify (PROTECTED) ====================
const verifyTwoFactorSetup = asyncHandler(async (req, res) => {
  await authService.verifyAndEnableTwoFactor(req.user.userId, req.body.code);
  res.status(200).json({ success: true, message: '2FA enabled successfully' });
});

// ==================== POST /api/auth/2fa/disable (PROTECTED) ====================
const disableTwoFactor = asyncHandler(async (req, res) => {
  await authService.disableTwoFactor(req.user.userId);
  res.status(200).json({ success: true, message: '2FA disabled' });
});

module.exports = {
  register,
  login,
  verifyLogin2FA,
  refreshToken,
  getCurrentUser,
  logout,
  forgotPassword,
  resetPassword,
  setupTwoFactor,
  verifyTwoFactorSetup,
  disableTwoFactor,
};
