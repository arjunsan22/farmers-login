const { z } = require('zod');

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const addToCartSchema = z.object({
  productId: objectIdSchema,
  quantity: z.coerce
    .number({ invalid_type_error: 'Quantity must be a number' })
    .positive('Quantity must be greater than 0')
    .finite('Invalid quantity'),
});

const updateCartQuantitySchema = z.object({
  productId: objectIdSchema,
  action: z.enum(['increase', 'decrease'], {
    errorMap: () => ({ message: 'Action must be increase or decrease' }),
  }),
});

const productIdBodySchema = z.object({
  productId: objectIdSchema,
});

const addReviewSchema = z.object({
  rating: z.coerce
    .number({ invalid_type_error: 'Rating must be a number' })
    .int('Rating must be an integer')
    .min(1, 'Rating must be at least 1 star')
    .max(5, 'Rating cannot exceed 5 stars'),
  comment: z
    .string()
    .trim()
    .min(3, 'Review comment must be at least 3 characters')
    .max(600, 'Review comment must be at most 600 characters'),
});

module.exports = {
  objectIdSchema,
  addToCartSchema,
  updateCartQuantitySchema,
  productIdBodySchema,
  addReviewSchema,
};
