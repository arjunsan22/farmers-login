const express = require('express');
const profileController = require('../controllers/profileController');
const { protectUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { uploadProfile } = require('../middlewares/upload');
const {
  addressSchema,
  updateProfileSchema,
  verifyOtpOnlySchema,
  newEmailSchema,
  newPasswordSchema,
} = require('../validators/userStep3Validator');

const router = express.Router();

router.use(protectUser);

router.get('/profile', profileController.getProfile);
router.patch(
  '/profile',
  uploadProfile.single('userImage'),
  validate(updateProfileSchema),
  profileController.updateProfile
);

// Addresses
router.get('/addresses', profileController.getAddresses);
router.post('/addresses', validate(addressSchema), profileController.addAddress);
router.put('/addresses/:id', validate(addressSchema), profileController.updateAddress);
router.delete('/addresses/:id', profileController.deleteAddress);

// Change Email OTP flow
router.post('/security/email/send-otp', profileController.sendChangeEmailOtp);
router.post(
  '/security/email/verify-otp',
  validate(verifyOtpOnlySchema),
  profileController.verifyChangeEmailOtp
);
router.post('/security/email/confirm', validate(newEmailSchema), profileController.confirmNewEmail);

// Change Password OTP flow
router.post('/security/password/send-otp', profileController.sendChangePasswordOtp);
router.post(
  '/security/password/verify-otp',
  validate(verifyOtpOnlySchema),
  profileController.verifyChangePasswordOtp
);
router.post(
  '/security/password/confirm',
  validate(newPasswordSchema),
  profileController.confirmNewPassword
);

module.exports = router;
