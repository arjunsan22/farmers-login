const express = require('express');
const passport = require('passport');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const validate = require('../middlewares/validate');
const { optionalUser } = require('../middlewares/auth');
const {
  signupSchema,
  otpVerifySchema,
  emailOnlySchema,
  loginSchema,
  resetPasswordSchema,
} = require('../validators/authValidator');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});

router.post('/signup', authLimiter, validate(signupSchema), authController.signup);
router.post('/verify-otp', authLimiter, validate(otpVerifySchema), authController.verifySignupOtp);
router.post('/resend-otp', authLimiter, validate(emailOnlySchema), authController.resendSignupOtp);

router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/logout', authController.logout);
router.get('/me', optionalUser, authController.getMe);

router.post('/forgot-password', authLimiter, validate(emailOnlySchema), authController.forgotPassword);
router.post(
  '/forgot-password/verify-otp',
  authLimiter,
  validate(otpVerifySchema),
  authController.verifyForgotPasswordOtp
);
router.post(
  '/forgot-password/resend-otp',
  authLimiter,
  validate(emailOnlySchema),
  authController.resendForgotPasswordOtp
);
router.post(
  '/reset-password',
  authLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

router.get(
  '/google',
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    accessType: 'offline',
    prompt: 'select_account',
    session: false,
  })
);

router.get('/google/callback', (req, res, next) => {
  const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173')
    .split(',')[0]
    .trim();
  passport.authenticate('google', { session: false }, (err, user, info) => {
    if (err) {
      console.error('Google callback error:', err);
      return res.redirect(`${frontendUrl}/login?error=google_auth_failed`);
    }
    if (!user) {
      const reason = info?.message || 'google_auth_failed';
      return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(reason)}`);
    }
    req.user = user;
    return authController.googleCallback(req, res, next);
  })(req, res, next);
});

module.exports = router;
