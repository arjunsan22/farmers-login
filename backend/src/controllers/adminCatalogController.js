const mongoose = require('mongoose');
const Category = require('../models/categoryModel');
const Product = require('../models/productModel');
const Blog = require('../models/blogModel');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ================= CATEGORIES =================
const getCategories = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const query = {};
  if (search) {
    query.name = { $regex: new RegExp(escapeRegex(search), 'i') };
  }

  const [totalCategories, categories] = await Promise.all([
    Category.countDocuments(query),
    Category.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
  ]);

  res.status(200).json({
    success: true,
    categories,
    currentPage: page,
    totalPages: Math.ceil(totalCategories / limit),
    totalCategories,
  });
});

const addCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const existing = await Category.findOne({
    name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') },
  });
  if (existing) {
    throw new AppError('Category already exists', 409, 'DUPLICATE_CATEGORY');
  }

  const category = await Category.create({ name: name.trim(), description: description.trim() });
  res.status(201).json({
    success: true,
    message: 'Category added successfully',
    category,
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid category ID', 400, 'INVALID_ID');
  }

  const existing = await Category.findOne({
    _id: { $ne: id },
    name: { $regex: new RegExp(`^${escapeRegex(name.trim())}$`, 'i') },
  });
  if (existing) {
    throw new AppError('Another category with this name already exists', 409, 'DUPLICATE_CATEGORY');
  }

  const category = await Category.findByIdAndUpdate(
    id,
    { name: name.trim(), description: description.trim() },
    { new: true }
  );
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Category updated successfully',
    category,
  });
});

const toggleCategoryList = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid category ID', 400, 'INVALID_ID');
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  category.isListed = !category.isListed;
  await category.save();

  res.status(200).json({
    success: true,
    message: category.isListed ? 'Category listed on store' : 'Category unlisted from store',
    category,
  });
});

const addCategoryOffer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { percentage } = req.body;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid category ID', 400, 'INVALID_ID');
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  const products = await Product.find({ category: category._id });
  const hasHigherProductOffer = products.some((p) => (p.productOffer || 0) > percentage);
  if (hasHigherProductOffer) {
    throw new AppError(
      'One or more products already have a higher product offer than this percentage',
      400,
      'HIGHER_PRODUCT_OFFER_EXISTS'
    );
  }

  category.categoryOffer = percentage;
  await category.save();

  for (const product of products) {
    const base = product.adminPrice || product.mainPrice || product.salePrice;
    product.productOffer = 0;
    product.salePrice = Math.max(1, Math.floor(base * (1 - percentage / 100)));
    await product.save();
  }

  res.status(200).json({
    success: true,
    message: `${percentage}% category offer applied cleanly`,
    category,
  });
});

const removeCategoryOffer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid category ID', 400, 'INVALID_ID');
  }

  const category = await Category.findById(id);
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  const products = await Product.find({ category: category._id });
  for (const product of products) {
    const restoreBase = product.adminPrice || product.mainPrice || product.salePrice;
    product.salePrice = restoreBase;
    product.productOffer = 0;
    await product.save();
  }

  category.categoryOffer = 0;
  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category offer removed and prices restored',
    category,
  });
});

// ================= PRODUCTS =================
const getProducts = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const categoryId = (req.query.category || '').trim();
  const ownerFilter = (req.query.owner || 'all').trim();
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const query = {};
  if (search) {
    query.productname = { $regex: new RegExp(escapeRegex(search), 'i') };
  }
  if (categoryId && mongoose.Types.ObjectId.isValid(categoryId)) {
    query.category = categoryId;
  }
  if (ownerFilter === 'admin') {
    query.userId = null;
  } else if (ownerFilter === 'farmer') {
    query.userId = { $ne: null };
  }

  const [totalProducts, products, categories] = await Promise.all([
    Product.countDocuments(query),
    Product.find(query)
      .populate('category', 'name isListed categoryOffer')
      .populate('userId', 'firstname lastname farmName')
      .sort({ createdOn: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Category.find({ isListed: true }).select('name categoryOffer').lean(),
  ]);

  res.status(200).json({
    success: true,
    products,
    categories,
    currentPage: page,
    totalPages: Math.ceil(totalProducts / limit),
    totalProducts,
  });
});

const resolveCategoryDoc = async (categoryInput) => {
  if (mongoose.Types.ObjectId.isValid(categoryInput)) {
    return Category.findById(categoryInput);
  }
  return Category.findOne({ name: { $regex: new RegExp(`^${escapeRegex(categoryInput)}$`, 'i') } });
};

const addProduct = asyncHandler(async (req, res) => {
  const {
    productName,
    description,
    tag,
    category,
    regularPrice,
    salePrice,
    quantity,
    unit,
    unitStep,
  } = req.body;

  const existing = await Product.findOne({
    productname: { $regex: new RegExp(`^${escapeRegex(productName.trim())}$`, 'i') },
  });
  if (existing) {
    throw new AppError('Product with this name already exists', 409, 'DUPLICATE_PRODUCT');
  }

  const categoryDoc = await resolveCategoryDoc(category);
  if (!categoryDoc) {
    throw new AppError('Invalid category selected', 400, 'INVALID_CATEGORY');
  }

  const images = (req.files || []).map((f) => f.path).filter(Boolean);
  if (images.length === 0) {
    throw new AppError('Please upload at least one product image', 400, 'IMAGES_REQUIRED');
  }

  const product = await Product.create({
    productname: productName.trim(),
    description: description.trim(),
    tag: tag || '',
    category: categoryDoc._id,
    mainPrice: regularPrice,
    salePrice,
    unit,
    unitStep,
    quantity,
    productImage: images,
    status: quantity > 0 ? 'available' : 'out of stock',
    createdOn: new Date(),
  });

  const populated = await Product.findById(product._id).populate('category', 'name categoryOffer');
  res.status(201).json({
    success: true,
    message: 'Product added successfully',
    product: populated,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const {
    productName,
    description,
    tag,
    category,
    regularPrice,
    salePrice,
    quantity,
    unit,
    unitStep,
    status,
  } = req.body;

  const existing = await Product.findOne({
    _id: { $ne: id },
    productname: { $regex: new RegExp(`^${escapeRegex(productName.trim())}$`, 'i') },
  });
  if (existing) {
    throw new AppError('Another product with this name already exists', 409, 'DUPLICATE_PRODUCT');
  }

  const categoryDoc = await resolveCategoryDoc(category);
  if (!categoryDoc) {
    throw new AppError('Invalid category selected', 400, 'INVALID_CATEGORY');
  }

  const newImages = (req.files || []).map((f) => f.path).filter(Boolean);
  const updateOps = {
    $set: {
      productname: productName.trim(),
      description: description.trim(),
      tag: tag || '',
      category: categoryDoc._id,
      mainPrice: regularPrice,
      salePrice,
      quantity,
      unit,
      unitStep,
      status: status || (quantity > 0 ? 'available' : 'out of stock'),
    },
  };
  if (newImages.length > 0) {
    updateOps.$push = { productImage: { $each: newImages } };
  }

  const updated = await Product.findByIdAndUpdate(id, updateOps, { new: true }).populate(
    'category',
    'name categoryOffer'
  );
  if (!updated) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    product: updated,
  });
});

const deleteProductImage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { imageUrl } = req.body;
  if (!mongoose.Types.ObjectId.isValid(id) || !imageUrl) {
    throw new AppError('Valid product ID and image URL are required', 400, 'INVALID_INPUT');
  }

  const product = await Product.findByIdAndUpdate(
    id,
    { $pull: { productImage: imageUrl } },
    { new: true }
  );
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Product image removed',
    product,
  });
});

const toggleBlockProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  product.isblocked = !product.isblocked;
  await product.save();

  res.status(200).json({
    success: true,
    message: product.isblocked ? 'Product blocked' : 'Product unblocked',
    product,
  });
});

const addProductOffer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { percentage } = req.body;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const product = await Product.findById(id).populate('category');
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  if (product.category?.categoryOffer > 0) {
    throw new AppError(
      'This category already has a category offer. Remove category offer first.',
      400,
      'CATEGORY_OFFER_ACTIVE'
    );
  }

  const base = product.adminPrice || product.mainPrice;
  product.productOffer = percentage;
  product.salePrice = Math.max(1, Math.floor(base * (1 - percentage / 100)));
  await product.save();

  res.status(200).json({
    success: true,
    message: `${percentage}% product offer applied cleanly`,
    product,
  });
});

const removeProductOffer = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid product ID', 400, 'INVALID_ID');
  }

  const product = await Product.findById(id);
  if (!product) {
    throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');
  }

  product.productOffer = 0;
  product.salePrice = product.adminPrice || product.mainPrice || product.salePrice;
  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product offer removed and price restored',
    product,
  });
});

// ================= BLOGS =================
const getBlogs = asyncHandler(async (req, res) => {
  const blogs = await Blog.find().sort({ createdAt: -1 }).lean();
  res.status(200).json({ success: true, blogs });
});

const addBlog = asyncHandler(async (req, res) => {
  const {
    name,
    categoryName,
    description,
    cultivationTime,
    cultivationClimate,
    cultivationSoil,
    howToPlant,
    deseases,
    remedies,
    pestisides,
  } = req.body;

  const mainPicture = req.files?.picture?.[0]?.path || '';
  const galleryImages = (req.files?.pictureGallery || []).map((f) => f.path).filter(Boolean);

  const blog = await Blog.create({
    name: name.trim(),
    categoryName: categoryName || '',
    description: description.trim(),
    cultivationTime: cultivationTime || '',
    cultivationClimate: cultivationClimate || '',
    cultivationSoil: cultivationSoil || '',
    howToPlant: howToPlant || '',
    deseases: deseases || '',
    remedies: remedies || '',
    pestisides: pestisides || '',
    picture: mainPicture,
    pictureGallery: galleryImages,
  });

  res.status(201).json({
    success: true,
    message: 'Cultivation blog guide published!',
    blog,
  });
});

const deleteBlog = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid blog ID', 400, 'INVALID_ID');
  }

  const blog = await Blog.findByIdAndDelete(id);
  if (!blog) {
    throw new AppError('Blog not found', 404, 'BLOG_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Blog deleted successfully',
  });
});

module.exports = {
  getCategories,
  addCategory,
  updateCategory,
  toggleCategoryList,
  addCategoryOffer,
  removeCategoryOffer,
  getProducts,
  addProduct,
  updateProduct,
  deleteProductImage,
  toggleBlockProduct,
  addProductOffer,
  removeProductOffer,
  getBlogs,
  addBlog,
  deleteBlog,
};
