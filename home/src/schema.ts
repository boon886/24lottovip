import { z, ZodSchema } from "zod";

export const checkForLoginSchema = z.object({
  phoneNumber: z.string(),
});

export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const registerRequestOTPSchema = z.object({
  phoneNumber: z.string(),
});

export const registerVerifyOTPSchema = z.object({
  phoneNumber: z.string(),
  otp: z.coerce.string().min(4).max(4),
});

export const registerCreateUserSchema = z.object({
  customerBankAccount: z.object({
    number: z.string(),
    bank: z.string(),
    name: z.string(),
  }),
  phoneNumber: z.string(),
  password: z.string(),
});

export const lobbyPlaySchema = z.object({
  channelCode: z.string(),
  metadata: z.object({
    game_id: z.string(),
  }),
});
