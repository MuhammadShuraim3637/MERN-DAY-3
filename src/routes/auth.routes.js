const express = require('express');
const router = express.Router();

const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/authenticate');

const {
  registerSchema,
  loginSchema,
  verifyLogin2FASchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verify2FASetupSchema,
} = require('../validations/auth.validation');

const controller = require('../controllers/auth.controller');

// ==================== PUBLIC ROUTES ====================
router.post('/register', validate(registerSchema), controller.register);
router.post('/login', validate(loginSchema), controller.login);
router.post('/login/verify-2fa', validate(verifyLogin2FASchema), controller.verifyLogin2FA);
router.post('/refresh-token', controller.refreshToken);
router.post('/forgot-password', validate(forgotPasswordSchema), controller.forgotPassword);
router.post('/reset-password/:token', validate(resetPasswordSchema), controller.resetPassword);

// ==================== PROTECTED ROUTES (login zaroori hai) ====================
router.get('/me', authenticate, controller.getCurrentUser);
router.post('/logout', authenticate, controller.logout);
router.post('/2fa/setup', authenticate, controller.setupTwoFactor);
router.post('/2fa/verify', authenticate, validate(verify2FASetupSchema), controller.verifyTwoFactorSetup);
router.post('/2fa/disable', authenticate, controller.disableTwoFactor);

module.exports = router;
