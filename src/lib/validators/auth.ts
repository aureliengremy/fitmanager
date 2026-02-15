// Auth form validation schemas
// Using Zod for type-safe validation

import { z } from 'zod';

/**
 * Signup form validation schema (Story 1.1)
 * Validates coach registration form fields
 */
export const signupSchema = z.object({
  name: z
    .string()
    .min(1, 'validation.required')
    .min(2, 'signup.errors.nameTooShort'),
  email: z
    .string()
    .min(1, 'validation.required')
    .email('signup.errors.emailInvalid'),
  password: z
    .string()
    .min(1, 'validation.required')
    .min(8, 'signup.errors.passwordTooShort'),
  confirmPassword: z
    .string()
    .min(1, 'validation.required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'signup.errors.passwordMismatch',
  path: ['confirmPassword'],
});

/**
 * Login form validation schema (Story 1.2)
 * Validates coach login form fields
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'validation.required')
    .email('login.errors.emailInvalid'),
  password: z
    .string()
    .min(1, 'validation.required'),
});

/**
 * Password reset request schema (Story 1.3)
 * Validates email for password reset request
 */
export const resetRequestSchema = z.object({
  email: z
    .string()
    .min(1, 'validation.required')
    .email('resetPassword.errors.emailInvalid'),
});

/**
 * Password reset schema (Story 1.3)
 * Validates new password and confirmation
 */
export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(1, 'validation.required')
    .min(8, 'resetPassword.errors.passwordTooShort'),
  confirmPassword: z
    .string()
    .min(1, 'validation.required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'resetPassword.errors.passwordMismatch',
  path: ['confirmPassword'],
});

// Type exports for form data
export type SignupFormData = z.infer<typeof signupSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type ResetRequestFormData = z.infer<typeof resetRequestSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
