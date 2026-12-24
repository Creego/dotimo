import { z } from 'zod'

export const MIN_PASSWORD_LENGTH = 8

// Reuse these in form schemas: z.object({ email: emailSchema, password: passwordSchema }); type with z.infer
export const emailSchema = z.string().trim().pipe(z.email())
export const passwordSchema = z.string().min(MIN_PASSWORD_LENGTH)

export const isEmail = (value: string): boolean => {
  return emailSchema.safeParse(value).success
}

export const isStrongPassword = (value: string): boolean => {
  return passwordSchema.safeParse(value).success
}

// Only same-origin paths are allowed as a post-login redirect (blocks open redirects like //evil.com)
export const safeRedirect = (value: unknown, fallback = '/'): string => {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback
}
