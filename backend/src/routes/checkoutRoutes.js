const express = require('express');
const checkoutController = require('../controllers/checkoutController');
const { protectUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { applyCouponSchema, placeOrderSchema } = require('../validators/userStep3Validator');

const router = express.Router();

router.use(protectUser);

router.get('/summary', checkoutController.getCheckoutSummary);
router.post('/apply-coupon', validate(applyCouponSchema), checkoutController.applyCoupon);
router.post('/razorpay-order', checkoutController.createRazorpayOrder);
router.post('/place-order', validate(placeOrderSchema), checkoutController.placeOrder);
router.get('/order-success/:orderId', checkoutController.getOrderSuccess);

module.exports = router;
