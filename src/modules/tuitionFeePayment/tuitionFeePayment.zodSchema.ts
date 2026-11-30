import { BillingFrequency, Month, StudentFeeType } from "#db-client";
import z4 from "zod/v4";

// =========================================================
// Create Tuition Fee Payment Route
// =========================================================
const createTuitionFeePaymentZodSchema = z4.object({
  academic_year_name: z4.string(),
  fee_type: z4.enum(StudentFeeType),
  billing_frequency: z4.enum(BillingFrequency),
  billing_period_name: z4.enum(Month).optional(),
  billing_period_key: z4.string().trim().nullable().optional(),
});

const confirmTuitionFeePaymentZodSchema = z4.object({
  tran_id: z4.string().trim().min(1, "Transaction ID is required."),
  val_id: z4.string().trim().min(1, "Validation ID is required."),
});

const failTuitionFeePaymentZodSchema = z4.object({
  tran_id: z4
    .string({
      error: "SSLCommerz callback transaction ID is required.",
    })
    .trim()
    .min(1, "SSLCommerz callback transaction ID is required."),
  val_id: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
  reason: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
  error: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
  error_reason: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
  fail_reason: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
});

const cancelTuitionFeePaymentZodSchema = z4.object({
  tran_id: z4.string().trim().min(1, "Transaction ID is required."),
  reason: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
  error: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
  error_reason: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
  cancel_reason: z4
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
});

const ipnTuitionFeePaymentZodSchema = z4.discriminatedUnion("status", [
  z4.object({
    status: z4.literal("VALID"),
    tran_id: z4.string().trim().min(1, "Transaction ID is required."),
    val_id: z4.string().trim().min(1, "Validation ID is required."),
    amount: z4
      .string()
      .trim()
      .regex(/^\d+(?:\.\d{1,2})?$/),
    currency_type: z4.literal("BDT"),
  }),
  z4.object({
    status: z4.enum(["FAILED", "CANCELLED", "EXPIRED", "UNATTEMPTED"]),
    tran_id: z4.string().trim().min(1, "Transaction ID is required."),
  }),
]);

export type TCreateTuitionFeePaymentZodSchema = z4.infer<
  typeof createTuitionFeePaymentZodSchema
>;
export type TConfirmTuitionFeePaymentZodSchema = z4.infer<
  typeof confirmTuitionFeePaymentZodSchema
>;
export type TFailTuitionFeePaymentZodSchema = z4.infer<
  typeof failTuitionFeePaymentZodSchema
>;
export type TCancelTuitionFeePaymentZodSchema = z4.infer<
  typeof cancelTuitionFeePaymentZodSchema
>;
export type TIpnTuitionFeePaymentZodSchema = z4.infer<
  typeof ipnTuitionFeePaymentZodSchema
>;

export const tuitionFeePaymentZodSchema = {
  createTuitionFeePaymentZodSchema,
  confirmTuitionFeePaymentZodSchema,
  failTuitionFeePaymentZodSchema,
  cancelTuitionFeePaymentZodSchema,
  ipnTuitionFeePaymentZodSchema,
};
