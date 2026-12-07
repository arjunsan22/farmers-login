const express = require('express');
const wishlistController = require('../controllers/wishlistController');
const { protectUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { productIdBodySchema } = require('../validators/shopValidator');

const router = express.Router();

router.use(protectUser);

router.get('/', wishlistController.getWishlist);
router.post('/add', validate(productIdBodySchema), wishlistController.addToWishlist);
router.post('/remove', validate(productIdBodySchema), wishlistController.removeFromWishlist);

module.exports = router;
