const { z } = require('zod');

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(/[A-Za-z]/, 'Password must include at least one letter')
  .regex(/\d/, 'Password must include at least one number')
  .regex(/[@#$%^&+=!*?_~-]/, 'Password must include at least one special character');

const addressSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(60),
  Houseno: z.string().trim().min(1, 'House/Building number is required').max(80),
  StreetMark: z.string().trim().max(100).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'City is required').max(60),
  state: z.string().trim().min(2, 'State is required').max(60),
  pincode: z.coerce
    .number({ invalid_type_error: 'Pincode must be a number' })
    .int()
    .min(100000, 'Pincode must be 6 digits')
    .max(999999, 'Pincode must be 6 digits'),
  Phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Primary phone must be 10 digits'),
  SecondPhone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Secondary phone must be 10 digits'),
});

const updateProfileSchema = z.object({
  firstname: z
    .string()
    .trim()
    .min(2, 'First name must be at least 2 characters')
    .max(40)
    .regex(/^[A-Za-z]+(?:\s[A-Za-z]+)*$/, 'First name must contain only letters'),
  lastname: z
    .string()
    .trim()
    .min(1, 'Last name is required')
    .max(40)
    .regex(/^[A-Za-z]+(?:\s[A-Za-z]+)*$/, 'Last name must contain only letters'),
  phone: z
    .string()
    .trim()
    .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits')
    .optional()
    .or(z.literal('')),
});

const verifyOtpOnlySchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be 6 digits'),
});

const newEmailSchema = z.object({
  newEmail: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  changeToken: z.string().min(10, 'Verification token required'),
});

const newPasswordSchema = z
  .object({
    changeToken: z.string().min(10, 'Verification token required'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const applyCouponSchema = z.object({
  couponCode: z.string().trim().min(1, 'Coupon code is required').max(40),
});

const placeOrderSchema = z.object({
  addressId: objectIdSchema,
  paymentMethod: z.enum(['cod', 'wallet', 'razorpay']),
  couponCode: z.string().trim().optional().or(z.literal('')),
  razorpay_order_id: z.string().optional(),
  razorpay_payment_id: z.string().optional(),
  razorpay_signature: z.string().optional(),
  payment_status: z.enum(['success', 'failed']).optional(),
  payment_error: z.string().optional(),
});

const returnOrderSchema = z.object({
  returnReason: z.string().trim().min(5, 'Please provide a return reason (min 5 chars)').max(300),
});

const walletOrderSchema = z.object({
  amount: z.coerce
    .number({ invalid_type_error: 'Amount must be a number' })
    .min(1, 'Minimum top-up amount is ₹1')
    .max(100000, 'Maximum top-up amount is ₹1,00,000'),
});

const walletVerifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  description: z.string().trim().max(120).optional(),
});

const farmerRegisterSchema = z.object({
  farmName: z.string().trim().min(2, 'Farm name is required').max(80),
  district: z.string().trim().min(2, 'District is required').max(60),
  location: z.string().trim().min(2, 'Location is required').max(120),
  yearsOfExperience: z.coerce
    .number({ invalid_type_error: 'Years of experience must be a number' })
    .min(0, 'Experience cannot be negative')
    .max(90, 'Invalid experience'),
});

const farmerProductSchema = z.object({
  productName: z.string().trim().min(2, 'Product name is required').max(80),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(1000),
  tag: z.string().trim().max(80).optional().or(z.literal('')),
  category: objectIdSchema,
  regularPrice: z.coerce.number().positive('Regular price must be positive'),
  salePrice: z.coerce.number().positive('Sale price must be positive'),
  quantity: z.coerce.number().min(0, 'Quantity cannot be negative'),
  unit: z.enum(['kg', 'g', 'litre', 'ml', 'piece']),
  unitStep: z.coerce.number().positive('Unit step must be positive'),
});

const farmerEditProductSchema = z.object({
  productName: z.string().trim().min(2, 'Product name is required').max(80),
  description: z.string().trim().min(5, 'Description must be at least 5 characters').max(1000),
  tag: z.string().trim().max(80).optional().or(z.literal('')),
  category: objectIdSchema,
  quantity: z.coerce.number().min(0, 'Quantity cannot be negative'),
  unit: z.enum(['kg', 'g', 'litre', 'ml', 'piece']),
  unitStep: z.coerce.number().positive('Unit step must be positive'),
});

const farmerOrderStatusSchema = z.object({
  Status: z.enum(['processing', 'shipping', 'delivered', 'return request', 'returned']),
});

const chatMessageSchema = z.object({
  text: z.string().trim().min(1, 'Message cannot be empty').max(1000),
});

module.exports = {
  objectIdSchema,
  addressSchema,
  updateProfileSchema,
  verifyOtpOnlySchema,
  newEmailSchema,
  newPasswordSchema,
  applyCouponSchema,
  placeOrderSchema,
  returnOrderSchema,
  walletOrderSchema,
  walletVerifySchema,
  farmerRegisterSchema,
  farmerProductSchema,
  farmerEditProductSchema,
  farmerOrderStatusSchema,
  chatMessageSchema,
};
