const express = require('express');
const { protectAdmin } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { uploadProductImages, uploadBlogImages } = require('../middlewares/upload');
const {
  adminLoginSchema,
  categorySchema,
  categoryOfferSchema,
  adminProductSchema,
  adminOrderStatusSchema,
  couponSchema,
  priceChartSchema,
  rejectProductSchema,
  adminPriceUpdateSchema,
  salesReportSchema,
  blogSchema,
} = require('../validators/adminValidator');
const authAndAnalytics = require('../controllers/adminAuthAndAnalyticsController');
const catalog = require('../controllers/adminCatalogController');
const operations = require('../controllers/adminOperationsController');

const router = express.Router();

// Public Admin Auth endpoints
router.post('/login', validate(adminLoginSchema), authAndAnalytics.adminLogin);
router.post('/logout', authAndAnalytics.adminLogout);

// Strictly protected Admin endpoints
router.use(protectAdmin);

router.get('/me', authAndAnalytics.getAdminMe);
router.get('/dashboard', authAndAnalytics.getDashboardStats);
router.post('/reports/sales', validate(salesReportSchema), authAndAnalytics.generateSalesReport);

// Customers
router.get('/customers', authAndAnalytics.getCustomers);
router.patch('/customers/:id/toggle-block', authAndAnalytics.toggleBlockCustomer);

// Categories
router.get('/categories', catalog.getCategories);
router.post('/categories', validate(categorySchema), catalog.addCategory);
router.put('/categories/:id', validate(categorySchema), catalog.updateCategory);
router.patch('/categories/:id/toggle-list', catalog.toggleCategoryList);
router.post('/categories/:id/offer', validate(categoryOfferSchema), catalog.addCategoryOffer);
router.delete('/categories/:id/offer', catalog.removeCategoryOffer);

// Products
router.get('/products', catalog.getProducts);
router.post(
  '/products',
  uploadProductImages.array('images', 4),
  validate(adminProductSchema),
  catalog.addProduct
);
router.put(
  '/products/:id',
  uploadProductImages.array('images', 4),
  validate(adminProductSchema),
  catalog.updateProduct
);
router.delete('/products/:id/image', catalog.deleteProductImage);
router.patch('/products/:id/toggle-block', catalog.toggleBlockProduct);
router.post('/products/:id/offer', validate(categoryOfferSchema), catalog.addProductOffer);
router.delete('/products/:id/offer', catalog.removeProductOffer);

// Orders
router.get('/orders', operations.getAllOrders);
router.patch(
  '/orders/:orderId/status',
  validate(adminOrderStatusSchema),
  operations.updateOrderStatus
);

// Coupons
router.get('/coupons', authAndAnalytics.getCoupons);
router.post('/coupons', validate(couponSchema), authAndAnalytics.addCoupon);
router.patch('/coupons/:id/toggle', authAndAnalytics.toggleCouponStatus);

// Farmers & Price Chart
router.get('/farmers', operations.getFarmersAndCharts);
router.patch('/farmers/:id/approve', operations.approveFarmer);
router.patch('/farmers/:id/reject', operations.rejectFarmer);
router.post('/price-chart', validate(priceChartSchema), operations.addOrUpdatePriceChart);
router.put('/price-chart/:id', validate(priceChartSchema), operations.editPriceChart);
router.delete('/price-chart/:id', operations.deletePriceChart);

// Farmer Product Approvals
router.get('/product-approvals', operations.getProductApprovals);
router.patch('/product-approvals/:id/approve', operations.approveProduct);
router.patch(
  '/product-approvals/:id/reject',
  validate(rejectProductSchema),
  operations.rejectProduct
);
router.patch(
  '/product-approvals/:id/price',
  validate(adminPriceUpdateSchema),
  operations.updateApprovedProductPrice
);

// Blogs
router.get('/blogs', catalog.getBlogs);
router.post(
  '/blogs',
  uploadBlogImages.fields([
    { name: 'picture', maxCount: 1 },
    { name: 'pictureGallery', maxCount: 5 },
  ]),
  validate(blogSchema),
  catalog.addBlog
);
router.delete('/blogs/:id', catalog.deleteBlog);

// Admin Wallet
router.get('/wallet', authAndAnalytics.getAdminWallet);

module.exports = router;
