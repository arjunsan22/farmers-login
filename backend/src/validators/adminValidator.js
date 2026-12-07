const { z } = require('zod');

const adminLoginSchema = z.object({
  email: z.string().trim().email('Valid admin email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(60, 'Category name cannot exceed 60 characters'),
  description: z.string().trim().min(3, 'Description is required').max(300),
});

const categoryOfferSchema = z.object({
  percentage: z.coerce
    .number({ invalid_type_error: 'Percentage must be a number' })
    .min(1, 'Offer percentage must be between 1 and 90')
    .max(90, 'Offer percentage cannot exceed 90%'),
});

const adminProductSchema = z
  .object({
    productName: z.string().trim().min(2, 'Product name is required').max(120),
    description: z.string().trim().min(5, 'Description must be at least 5 characters').max(2000),
    tag: z.string().trim().max(80).optional().or(z.literal('')),
    category: z.string().trim().min(1, 'Category is required'),
    regularPrice: z.coerce.number().positive('Regular price must be greater than 0'),
    salePrice: z.coerce.number().positive('Sale price must be greater than 0'),
    quantity: z.coerce.number().min(0, 'Quantity cannot be negative'),
    unit: z.enum(['kg', 'g', 'litre', 'ml', 'piece'], {
      errorMap: () => ({ message: 'Unit must be kg, g, litre, ml, or piece' }),
    }),
    unitStep: z.coerce.number().min(0.1, 'Unit step must be at least 0.1'),
    status: z.enum(['available', 'out of stock', 'discountinue', 'discontinue']).optional(),
  })
  .refine((data) => data.salePrice <= data.regularPrice, {
    message: 'Sale price cannot exceed regular price',
    path: ['salePrice'],
  });

const adminOrderStatusSchema = z.object({
  Status: z.enum([
    'pending',
    'processing',
    'shipping',
    'delivered',
    'cancelled',
    'returned',
  ]),
});

const couponSchema = z
  .object({
    couponCode: z
      .string()
      .trim()
      .min(3, 'Coupon code must be at least 3 characters')
      .max(25, 'Coupon code cannot exceed 25 characters')
      .toUpperCase(),
    couponType: z.enum(['Percentage', 'Fixed', 'percentage', 'fixed']).default('Fixed'),
    description: z.string().trim().min(3, 'Description is required').max(250),
    offerPrice: z.coerce.number().positive('Offer value must be greater than 0'),
    minimumPrice: z.coerce.number().min(0, 'Minimum purchase cannot be negative'),
    usageLimit: z.coerce.number().int().min(1, 'Usage limit must be at least 1').max(100),
    startOn: z.coerce.date({ invalid_type_error: 'Valid start date is required' }),
    expireOn: z.coerce.date({ invalid_type_error: 'Valid expiry date is required' }),
    isActive: z.boolean().optional().default(true),
  })
  .refine((data) => data.expireOn > data.startOn, {
    message: 'Expiry date must be after start date',
    path: ['expireOn'],
  });

const priceChartSchema = z.object({
  category: z.string().trim().min(1, 'Category is required').max(80),
  product: z.string().trim().min(2, 'Product name is required').max(80),
  minPrice: z.coerce.number().positive('Reference price must be greater than 0'),
});

const rejectProductSchema = z.object({
  message: z.string().trim().min(3, 'Rejection reason is required').max(300),
});

const adminPriceUpdateSchema = z.object({
  adminPrice: z.coerce.number().positive('Admin price must be greater than 0'),
});

const salesReportSchema = z.object({
  reportType: z.enum(['daily', 'weekly', 'monthly', 'yearly', 'custom']),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
  format: z.enum(['pdf', 'excel']),
});

const blogSchema = z.object({
  name: z.string().trim().min(2, 'Crop / Blog title is required').max(120),
  categoryName: z.string().trim().max(80).optional().or(z.literal('')),
  description: z.string().trim().min(5, 'Description is required').max(4000),
  cultivationTime: z.string().trim().max(250).optional().or(z.literal('')),
  cultivationClimate: z.string().trim().max(250).optional().or(z.literal('')),
  cultivationSoil: z.string().trim().max(250).optional().or(z.literal('')),
  howToPlant: z.string().trim().max(4000).optional().or(z.literal('')),
  deseases: z.string().trim().max(2000).optional().or(z.literal('')),
  remedies: z.string().trim().max(2000).optional().or(z.literal('')),
  pestisides: z.string().trim().max(2000).optional().or(z.literal('')),
});

module.exports = {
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
};
