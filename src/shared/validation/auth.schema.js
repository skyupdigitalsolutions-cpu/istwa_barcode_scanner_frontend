import { z } from 'zod';

export const loginSchema = z.strictObject({
  login: z.string('Login is required').trim().toLowerCase().min(1, 'Login is required').max(100, 'Login is too long'),
  password: z.string('Password is required').min(1, 'Password is required').max(128, 'Password is too long'),
});
