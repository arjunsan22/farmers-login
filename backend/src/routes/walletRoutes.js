const express = require('express');
const walletController = require('../controllers/walletController');
const { protectUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { walletOrderSchema, walletVerifySchema } = require('../validators/userStep3Validator');

const router = express.Router();

router.use(protectUser);

router.get('/', walletController.getWallet);
router.post('/razorpay-order', validate(walletOrderSchema), walletController.createWalletRazorpayOrder);
router.post('/razorpay-verify', validate(walletVerifySchema), walletController.verifyWalletRazorpayPayment);

module.exports = router;
