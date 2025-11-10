import { z } from 'zod';

/**
 * Shared validation schemas for forms and API requests
 */

// Auth schemas
export const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginInput = z.infer<typeof loginSchema>;

// POR schemas
export const porStatusEnum = z.enum(['Draft', 'Submitted', 'Approved', 'Rejected', 'Fulfilled']);

export const uomEnum = z.enum(['kg', 'lbs', 'tons', 'mt', 'pieces', 'units', 'boxes']);

export const createPORSchema = z.object({
  companyId: z.string().min(1, 'Company is required'),
  clientId: z.string().min(1, 'Client is required'),
  productId: z.string().min(1, 'Product is required'),
  rawMaterialId: z.string().min(1, 'Raw material is required'),
  quantity: z.number().positive('Quantity must be greater than 0'),
  uom: uomEnum,
  notes: z.string().optional(),
});

export type CreatePORInput = z.infer<typeof createPORSchema>;

export const updatePORSchema = createPORSchema.partial();

export type UpdatePORInput = z.infer<typeof updatePORSchema>;

export const porActionSchema = z.object({
  reason: z.string().optional(),
});

export type PORActionInput = z.infer<typeof porActionSchema>;

// Comment schema
export const createCommentSchema = z.object({
  text: z.string().min(1, 'Comment text is required').max(1000, 'Comment is too long'),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;

// Company schema
export const companySchema = z.object({
  name: z.string().min(1, 'Company name is required').max(100),
  code: z
    .string()
    .min(1, 'Company code is required')
    .max(20)
    .regex(/^[A-Z0-9]+$/, 'Code must be uppercase alphanumeric'),
  isActive: z.boolean().default(true),
});

export type CompanyInput = z.infer<typeof companySchema>;

// Client schema
export const clientSchema = z.object({
  companyId: z.string().min(1, 'Company is required'),
  name: z.string().min(1, 'Client name is required').max(100),
  code: z
    .string()
    .min(1, 'Client code is required')
    .max(20)
    .regex(/^[A-Z0-9]+$/, 'Code must be uppercase alphanumeric'),
  isActive: z.boolean().default(true),
});

export type ClientInput = z.infer<typeof clientSchema>;

// Product schema
export const productSchema = z.object({
  companyId: z.string().min(1, 'Company is required'),
  name: z.string().min(1, 'Product name is required').max(100),
  sku: z
    .string()
    .min(1, 'SKU is required')
    .max(50)
    .regex(/^[A-Z0-9-]+$/, 'SKU must be uppercase alphanumeric with hyphens'),
  isActive: z.boolean().default(true),
});

export type ProductInput = z.infer<typeof productSchema>;

// Raw Material schema
export const rawMaterialSchema = z.object({
  productId: z.string().min(1, 'Product is required'),
  name: z.string().min(1, 'Raw material name is required').max(100),
  code: z
    .string()
    .min(1, 'Code is required')
    .max(20)
    .regex(/^[A-Z0-9]+$/, 'Code must be uppercase alphanumeric'),
  isActive: z.boolean().default(true),
});

export type RawMaterialInput = z.infer<typeof rawMaterialSchema>;

// File upload schema
export const fileUploadSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.enum([
    'application/pdf',
    'text/csv',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
    'image/png',
    'image/jpeg',
    'image/jpg',
  ]),
  size: z.number().max(10 * 1024 * 1024, 'File size must be less than 10MB'),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type PaginationInput = z.infer<typeof paginationSchema>;

// Filter schemas
export const porFilterSchema = paginationSchema.extend({
  status: porStatusEnum.optional(),
  companyId: z.string().optional(),
  clientId: z.string().optional(),
  productId: z.string().optional(),
  createdBy: z.string().optional(),
  search: z.string().optional(),
});

export type PORFilterInput = z.infer<typeof porFilterSchema>;

// ID param schema
export const idParamSchema = z.object({
  id: z.string().min(1),
});

export type IdParam = z.infer<typeof idParamSchema>;
