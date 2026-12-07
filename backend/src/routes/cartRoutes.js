const express = require('express');
const cartController = require('../controllers/cartController');
const { protectUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  addToCartSchema,
  updateCartQuantitySchema,
  productIdBodySchema,
} = require('../validators/shopValidator');

const router = express.Router();

router.use(protectUser);

router.get('/', cartController.getCart);
router.post('/add', validate(addToCartSchema), cartController.addToCart);
router.post('/update', validate(updateCartQuantitySchema), cartController.updateQuantity);
router.post('/remove', validate(productIdBodySchema), cartController.removeFromCart);
router.get('/check/:productId', cartController.checkCartQuantity);
router.post('/validate-stock', cartController.validateCartStock);

module.exports = router;
