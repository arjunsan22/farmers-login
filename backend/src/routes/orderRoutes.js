const express = require('express');
const orderController = require('../controllers/orderController');
const { protectUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { returnOrderSchema } = require('../validators/userStep3Validator');

const router = express.Router();

router.use(protectUser);

router.get('/', orderController.getOrderHistory);
router.post('/:orderId/cancel', orderController.cancelOrder);
router.post('/:orderId/return', validate(returnOrderSchema), orderController.returnOrder);
router.get('/:orderId/invoice', orderController.downloadInvoice);
router.get('/:orderId/check-stock', orderController.checkStockAvailability);
router.post('/:orderId/razorpay-create', orderController.createRazorpayRetryOrder);
router.post('/:orderId/razorpay-verify', orderController.verifyRetryPayment);

module.exports = router;
