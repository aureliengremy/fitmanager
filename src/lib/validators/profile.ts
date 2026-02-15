// Profile form validation schemas
// Using Zod for type-safe validation

import { z } from 'zod';

/**
 * Coach profile update schema (Story 1.4)
 * Validates profile form fields
 */
export const profileSchema = z.object({
  name: z
    .string()
    .min(1, 'validation.required')
    .min(2, 'profile.errors.nameTooShort'),
  email: z
    .string()
    .min(1, 'validation.required')
    .email('profile.errors.emailInvalid'),
});

// Type export for form data
export type ProfileFormData = z.infer<typeof profileSchema>;
