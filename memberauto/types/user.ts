import { z } from 'zod'

export const userSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  lineUserId: z.string().min(1),
  dateJoined: z.coerce.date(),
  memberLevel: z.string().optional().default('basic'),
  verifiedEmail: z.boolean().default(false),
  verifiedPhone: z.boolean().default(false),
  balance: z.number().nonnegative().default(0),
  totalBets: z.number().int().nonnegative().default(0),
  totalWinnings: z.number().nonnegative().default(0),
  lastActive: z.coerce.date().optional(),
  profileImage: z.string().optional().or(z.literal('')),
})

export type User = z.infer<typeof userSchema>

export const userUpdateSchema = userSchema.pick({
  name: true,
  email: true,
  phone: true,
  profileImage: true,
}).partial()

export type UserUpdateData = z.infer<typeof userUpdateSchema>



