// Invitation validation schemas
// Story 4.3: Client Accepts Invitation

import { z } from 'zod';

export const acceptInvitationSchema = z.object({
  name: z
    .string()
    .min(2, 'signup.errors.nameTooShort'),
  password: z
    .string()
    .min(8, 'signup.errors.passwordTooShort'),
  confirmPassword: z
    .string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'signup.errors.passwordMismatch',
  path: ['confirmPassword'],
});

export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;
