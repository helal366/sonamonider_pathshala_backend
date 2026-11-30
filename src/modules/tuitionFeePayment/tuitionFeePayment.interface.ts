import type {
  TCancelTuitionFeePaymentZodSchema,
  TConfirmTuitionFeePaymentZodSchema,
  TFailTuitionFeePaymentZodSchema,
  TIpnTuitionFeePaymentZodSchema,
} from "./tuitionFeePayment.zodSchema.js";

export type IConfirmTuitionFeePaymentPayload =
  TConfirmTuitionFeePaymentZodSchema;
export type IFailTuitionFeePaymentPayload =
  TFailTuitionFeePaymentZodSchema;
export type ICancelTuitionFeePaymentPayload =
  TCancelTuitionFeePaymentZodSchema;
export type IIpnTuitionFeePaymentPayload = TIpnTuitionFeePaymentZodSchema;
