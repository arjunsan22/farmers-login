const { z } = require('zod');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(/[A-Za-z]/, 'Password must include at least one letter')
  .regex(/\d/, 'Password must include at least one number')
  .regex(/[@#$%^&+=!*?_~-]/, 'Password must include at least one special character (@#$%^&+=!*?)');

const nameSchema = (label) =>
  z
    .string()
    .trim()
    .min(2, `${label} must be at least 2 characters`)
    .max(40, `${label} must be at most 40 characters`)
    .regex(/^[A-Za-z]+(?:\s[A-Za-z]+)*$/, `${label} must contain only letters`);

const emailSchema = z.string().trim().toLowerCase().email('Please enter a valid email address');

const signupSchema = z
  .object({
    firstname: nameSchema('First name'),
    lastname: nameSchema('Last name'),
    email: emailSchema,
    phone: z
      .string()
      .trim()
      .regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
    password: passwordSchema,
    confirmpassword: z.string(),
    referralCode: z.string().trim().max(20).optional().or(z.literal('')),
  })
  .refine((data) => data.password === data.confirmpassword, {
    message: 'Passwords do not match',
    path: ['confirmpassword'],
  });

const otpVerifySchema = z.object({
  email: emailSchema,
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'OTP must be a 6-digit number'),
});

const emailOnlySchema = z.object({
  email: emailSchema,
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});

const resetPasswordSchema = z
  .object({
    email: emailSchema,
    resetToken: z.string().min(10, 'Invalid or missing reset verification token'),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

module.exports = {
  signupSchema,
  otpVerifySchema,
  emailOnlySchema,
  loginSchema,
  resetPasswordSchema,
};
