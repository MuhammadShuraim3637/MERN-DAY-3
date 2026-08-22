const { z } = require('zod');

// ---------- CREATE ----------
// Naya product banate waqt ye rules follow hone chahiye
const createProductSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),

  price: z
    .number({
      required_error: 'Price is required',
      invalid_type_error: 'Price must be a number',
    })
    .positive('Price must be a positive number'),

  category: z
    .string({ required_error: 'Category is required' })
    .trim()
    .min(2, 'Category must be at least 2 characters'),

  description: z.string().trim().max(1000).optional(),

  inStock: z.boolean().optional(),

  status: z.enum(['active', 'inactive']).optional(),
});

// ---------- UPDATE ----------
// Update mein saare fields optional hain (partial update allowed hai),
// lekin agar koi field aaye to usi rule ko follow karna chahiye jo create mein tha
const updateProductSchema = createProductSchema.partial();

// ---------- ROUTE PARAM: id ----------
// URL se aane wala id hamesha string hoti hai, isko validate + number mein convert karte hain
const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^\d+$/, 'Product ID must be a positive number')
    .transform(Number),
});

// ---------- QUERY PARAMS: pagination + search + filter ----------
const productQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val) : 1))
    .refine((val) => val > 0, { message: 'Page must be a positive number' }),

  limit: z
    .string()
    .optional()
    .transform((val) => (val ? parseInt(val) : 10))
    .refine((val) => val > 0 && val <= 100, {
      message: 'Limit must be between 1 and 100',
    }),

  search: z.string().trim().optional(),

  category: z.string().trim().optional(),

  minPrice: z
    .string()
    .optional()
    .transform((val) => (val ? parseFloat(val) : undefined))
    .refine((val) => val === undefined || val >= 0, {
      message: 'minPrice cannot be negative',
    }),

  maxPrice: z
    .string()
    .optional()
    .transform((val) => (val ? parseFloat(val) : undefined))
    .refine((val) => val === undefined || val >= 0, {
      message: 'maxPrice cannot be negative',
    }),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  idParamSchema,
  productQuerySchema,
};
