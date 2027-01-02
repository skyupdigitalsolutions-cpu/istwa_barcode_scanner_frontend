import { z } from 'zod';
import { ROLES } from '../constants/roles.js';
import { optional, phone, text } from './common.js';

const COMMON = new Set(['1234567890', '0123456789', 'password123', 'password1234', 'qwertyuiop',
  '1111111111', 'iloveyou123', 'admin12345', 'welcome123', 'abcd123456', 'india12345',
  '9876543210', 'password@123', 'admin@12345', 'qwerty12345', '0000000000']);

export const newPassword = z.string('Use at least 10 characters')
  .min(10, 'Use at least 10 characters').max(128, 'Password is too long')
  .refine((value) => !COMMON.has(value.toLowerCase()), 'This password is too easy to guess');

const login = z.string('Login is required').trim().toLowerCase()
  .refine((value) => z.email().safeParse(value).success || /^[6-9]\d{9}$/.test(value),
    'Enter an email address or 10-digit mobile number');

const fields = {
  name: text('Name', 100),
  login,
  role: z.enum(ROLES, 'Choose a role'),
  // Gets the code for a forgotten password. Without it, a mobile number used as login gets it.
  phone: optional(phone),
};

export const createUserSchema = z.strictObject({ ...fields, password: newPassword });

export const updateUserSchema = z.strictObject({
  ...fields,
  active: z.boolean(),
  password: z.preprocess((v) => (v === '' ? undefined : v), newPassword.optional()),
});

export const changePasswordSchema = z.strictObject({
  current_password: z.string().min(1, 'Enter your current password').max(128),
  new_password: newPassword,
});

const resetLogin = z.string().trim().toLowerCase().min(1, 'Enter your email or mobile number').max(100, 'Login is too long');

export const forgotPasswordSchema = z.strictObject({ login: resetLogin });

export const resetPasswordSchema = z.strictObject({
  login: resetLogin,
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6 digits from WhatsApp'),
  new_password: newPassword,
});

// The WhatsApp number of a login, or null.
export const resetPhoneOf = ({ phone: number, login: name }) => number ?? (/^[6-9]\d{9}$/.test(name) ? name : null);
