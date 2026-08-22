const {z}= require('zod');
const registerSchema = z.object({
    name: z.string({required_error: 'Name is required'}).trim().min(2, 'Name must be at least 2 characters').max(100, 'Name must be less than 100 characters'),
    email: z.string({required_error: 'Email is required'}).trim().email('Invalid email address'),
    password: z
    .string({required_error: 'Password is required'})
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
});
const loginSchema = z.object({
    email: z.string({required_error: 'Email is required'}).trim().email('Invalid email address'),
    password: z.string({required_error: 'Password is required'}).min(8, 'Password must be at least 8 characters'),
});

const verifyLogin2FASchema = z.object({
    tempToken: z.string({required_error: 'Temporary token is required'}),
    code: z.string({required_error: 'Verification code is required'}).length(6, 'Verification code must be 6 characters'),
});
const forgotPasswordSchema = z.object({
    email: z.string({required_error: 'Email is required'}).trim().email('Invalid email address'),
});

const resetPasswordSchema = z.object({
    password: z
    .string({required_error: 'Password is required'})
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
});

const verify2FASetupSchema = z.object({
    code: z.string({required_error: 'Verification code is required'}).length(6, 'Verification code must be 6 characters'),
});
module.exports = {
    registerSchema,
    loginSchema,
    verifyLogin2FASchema,
    forgotPasswordSchema,
    resetPasswordSchema,
    verify2FASetupSchema,
};