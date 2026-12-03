import { z } from "zod";
import { PROVINCES } from "@/lib/provinces";

export const emailSchema = z.string().trim().email().max(160);
export const passwordSchema = z
  .string()
  .min(10, "Use at least 10 characters.")
  .max(200)
  .regex(/[A-Za-z]/, "Include a letter.")
  .regex(/[0-9]/, "Include a number.");

export const registerSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: emailSchema,
  password: passwordSchema,
  phone: z.string().trim().regex(/^$|^0\d{9}$/, "Use a 10-digit South African number, or leave it blank."),
  marketingOptIn: z.boolean(),
  referralCode: z.string().trim().max(40).optional().default(""),
});

export const addressSchema = z.object({
  recipient: z.string().trim().min(1).max(120),
  phone: z.string().trim().regex(/^0\d{9}$/, "Enter a 10-digit South African phone number."),
  line1: z.string().trim().min(1).max(160),
  line2: z.string().trim().max(160).optional().default(""),
  suburb: z.string().trim().min(1).max(80),
  city: z.string().trim().min(1).max(80),
  province: z.enum(PROVINCES),
  postalCode: z.string().trim().regex(/^\d{4}$/, "Enter a 4-digit postal code."),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: emailSchema,
  topic: z.string().trim().min(1).max(80),
  message: z.string().trim().min(10).max(4000),
});
