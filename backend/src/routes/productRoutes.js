const express = require('express');
const productController = require('../controllers/productController');
const { protectUser, optionalUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { addReviewSchema } = require('../validators/shopValidator');

const router = express.Router();

router.get('/products', optionalUser, productController.getShopProducts);
router.get('/products/:id', optionalUser, productController.getProductDetails);
router.post(
  '/products/:id/reviews',
  protectUser,
  validate(addReviewSchema),
  productController.addReview
);
router.delete('/reviews/:reviewId', protectUser, productController.removeReview);

module.exports = router;
