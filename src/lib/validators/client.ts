// Client validation schemas
// Story 4.1: Add Client Manually

import { z } from 'zod';

export const addClientSchema = z.object({
  name: z
    .string()
    .min(2, 'clients.errors.nameTooShort')
    .max(100, 'clients.errors.nameTooLong'),
  email: z
    .string()
    .email('clients.errors.emailInvalid'),
});

export type AddClientInput = z.infer<typeof addClientSchema>;
