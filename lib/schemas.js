import { z } from 'zod'

export const email = z.email('Enter a valid email address')
export const name = z.string().trim().min(2, 'Enter your name').max(80)
export const phone = z.string().trim().regex(/^\+?[0-9][0-9\s-]{6,18}$/, 'Enter a valid phone number')
export const password = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(72, 'Use at most 72 characters')
  .refine((s) => /[a-zA-Z]/.test(s) && /\d/.test(s), 'Include at least one letter and one number')

const confirmed = (shape, key) =>
  z.object({ ...shape, confirm: z.string() }).refine((v) => v[key] === v.confirm, { message: 'Passwords do not match', path: ['confirm'] })

export const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password') })
export const registerSchema = confirmed({ name, email, phone: z.union([z.literal(''), phone]), password }, 'password')
export const forgotSchema = z.object({ email })
export const resetSchema = confirmed({ password }, 'password')
export const changePasswordSchema = confirmed({ currentPassword: z.string().min(1, 'Enter your current password'), newPassword: password }, 'newPassword')
export const contactSchema = z.object({ name, email, subject: z.string().trim().min(3, 'Enter a subject').max(120), message: z.string().trim().min(10, 'Tell us a little more').max(3000) })
export const profileSchema = z.object({ name, phone: z.union([z.literal(''), phone]), city: z.string().max(60) })

export const detailsSchema = (travel) =>
  z.object({
    contactName: name,
    contactEmail: email,
    contactPhone: phone,
    boardingStopId: z.string(),
    droppingStopId: z.string(),
    passengers: z.array(
      z.object({
        itemId: z.number(),
        name,
        age: travel ? z.string().regex(/^\d{1,3}$/, 'Enter an age').refine((s) => Number(s) <= 120, 'Enter a valid age') : z.string(),
        gender: travel ? z.enum(['Male', 'Female', 'Other'], 'Choose one') : z.string(),
      }),
    ),
  })
