const express = require('express');
const farmerController = require('../controllers/farmerController');
const { protectUser } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { uploadProfile, uploadProductImages } = require('../middlewares/upload');
const {
  farmerRegisterSchema,
  farmerProductSchema,
  farmerEditProductSchema,
  farmerOrderStatusSchema,
} = require('../validators/userStep3Validator');

const router = express.Router();

router.use(protectUser);

router.post(
  '/register',
  uploadProfile.single('certificate'),
  validate(farmerRegisterSchema),
  farmerController.registerFarmer
);
router.get('/price-chart', farmerController.getPriceChart);
router.get('/products', farmerController.getMyProducts);
router.post(
  '/products',
  uploadProductImages.array('productImage', 4),
  validate(farmerProductSchema),
  farmerController.addFarmerProduct
);
router.put(
  '/products/:id',
  validate(farmerEditProductSchema),
  farmerController.editFarmerProduct
);
router.patch('/products/:id/toggle-block', farmerController.toggleBlockFarmerProduct);
router.get('/orders', farmerController.getFarmerOrders);
router.patch(
  '/orders/:orderId/status',
  validate(farmerOrderStatusSchema),
  farmerController.updateFarmerOrderStatus
);

module.exports = router;
