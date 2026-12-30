import { z } from 'zod';
import { day, text } from './common.js';

export const MIN_CODE = 6;
const code = z.string('Enter the security code').min(1, 'Enter the security code').max(100, 'Security code is too long');

export const createNotebookSchema = z.strictObject({
  name: text('Name', 60),
  code: code.min(MIN_CODE, `Use at least ${MIN_CODE} letters or numbers`),
});
export const openNotebookSchema = z.strictObject({ code });
export const deleteNotebookSchema = z.strictObject({ code: code.optional() });
export const noteSchema = z.strictObject({ code, date: day, text: text('Note', 5000) });
