import axios from "axios";
import { OnlinePaymentStatus, Prisma } from "#db-client";
import { StatusCodes } from "http-status-codes";
import { envVars } from "../../config/index.js";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";
import { toAuditJson } from "../../helperFunctions/helpers/helperFunctions.js";
import { prisma } from "../../lib/prisma.js";
import { sslCommerzInit } from "../../utils/sslCommerz/sslCommerz_init.js";
import type {
  ICancelTuitionFeePaymentPayload,
  IConfirmTuitionFeePaymentPayload,
  IFailTuitionFeePaymentPayload,
  IIpnTuitionFeePaymentPayload,
} from "./tuitionFeePayment.interface.js";
import type { TCreateTuitionFeePaymentZodSchema } from "./tuitionFeePayment.zodSchema.js";

interface ISslCommerzValidationResponse {
  status?: string;
  tran_id?: string;
  amount?: string;
  tran_date?: string;
  currency_type?: string;
}

const validateSslPayment = async (
  valId: string,
): Promise<ISslCommerzValidationResponse> => {
  const paymentGatewayHost =
    envVars.NODE_ENV === "production" ? "securepay" : "sandbox";
  const validationUrl = new URL(
    `https://${paymentGatewayHost}.sslcommerz.com/validator/api/validationserverAPI.php`,
  );
  validationUrl.search = new URLSearchParams({
    val_id: valId,
    store_id: envVars.SSL_COMMERZ_STORE_ID,
    store_passwd: envVars.SSL_COMMERZ_STORE_PASSWORD,
    format: "json",
  }).toString();

  try {
    const response = await axios.get<ISslCommerzValidationResponse>(
      validationUrl.toString(),
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new AppError(
        "SSLCommerz validation server unreachable.",
        StatusCodes.BAD_GATEWAY,
      );
    }
    throw error;
  }
};

const parseTransactionDate = (value?: string) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    throw new AppError(
      "Invalid SSLCommerz transaction date.",
      StatusCodes.BAD_REQUEST,
    );
  }
  return date;
};

const verifySuccessfulSslPayment = async (
  transactionId: string,
  valId: string,
) => {
  const verifiedData = await validateSslPayment(valId);
  if (
    (verifiedData.status !== "VALID" && verifiedData.status !== "VALIDATED") ||
    verifiedData.tran_id !== transactionId
  ) {
    throw new AppError(
      "SSLCommerz could not verify this payment transaction.",
      StatusCodes.BAD_REQUEST,
    );
  }
  if (verifiedData.currency_type !== "BDT") {
    throw new AppError(
      "The verified payment currency does not match the student fee.",
      StatusCodes.BAD_REQUEST,
    );
  }

  const payment = await prisma.studentFeePayment.findUnique({
    where: { online_tran_id: transactionId },
  });
  if (!payment) {
    throw new AppError(
      "Student fee payment not found for this transaction.",
      StatusCodes.NOT_FOUND,
    );
  }

  let verifiedAmount: Prisma.Decimal;
  try {
    verifiedAmount = new Prisma.Decimal(verifiedData.amount ?? "");
  } catch {
    throw new AppError(
      "SSLCommerz returned an invalid transaction amount.",
      StatusCodes.BAD_REQUEST,
    );
  }
  if (!verifiedAmount.equals(payment.amount_paid)) {
    throw new AppError(
      "The verified payment amount does not match the student fee.",
      StatusCodes.BAD_REQUEST,
    );
  }

  return { verifiedData, payment };
};

const updateOnlinePaymentStatus = async (
  transactionId: string,
  status: OnlinePaymentStatus,
  transactionDate: Date,
  reason?: string,
) =>
  prisma.$transaction(async (tx) => {
    const existing = await tx.studentFeePayment.findUnique({
      where: { online_tran_id: transactionId },
    });

    if (!existing) {
      throw new AppError(
        "Student fee payment not found for this transaction.",
        StatusCodes.NOT_FOUND,
      );
    }

    if (existing.payment_status === status) {
      return existing;
    }
    if (existing.payment_status !== OnlinePaymentStatus.PENDING) {
      throw new AppError(
        "This payment transaction has already been finalized.",
        StatusCodes.CONFLICT,
      );
    }
    if (!existing.created_by_id) {
      throw new AppError(
        "Payment creator is missing; the status change cannot be audited.",
        StatusCodes.INTERNAL_SERVER_ERROR,
      );
    }

    const reasonField =
      status === OnlinePaymentStatus.FAILED
        ? "online_fail_reason"
        : status === OnlinePaymentStatus.CANCELLED
          ? "online_cancel_reason"
          : undefined;
    const updated = await tx.studentFeePayment.update({
      where: { id: existing.id },
      data: {
        payment_status: status,
        online_tran_date: transactionDate,
        paid_at:
          status === OnlinePaymentStatus.SUCCESS ? transactionDate : null,
        ...(reasonField && reason ? { [reasonField]: reason } : {}),
      },
    });

    await tx.auditLog.create({
      data: {
        entity_id: updated.id,
        entity_name: "studentFeePayment",
        action: "UPDATE",
        changed_by_id: existing.created_by_id,
        old_value: toAuditJson({
          payment_status: existing.payment_status,
          online_tran_date: existing.online_tran_date,
          paid_at: existing.paid_at,
          online_cancel_reason: existing.online_cancel_reason,
          online_fail_reason: existing.online_fail_reason,
        }),
        new_value: toAuditJson({
          payment_status: updated.payment_status,
          online_tran_date: updated.online_tran_date,
          paid_at: updated.paid_at,
          online_cancel_reason: updated.online_cancel_reason,
          online_fail_reason: updated.online_fail_reason,
        }),
      },
    });

    return updated;
  });

const createOrRefreshPendingPayment = async ({
  userId,
  payload,
  classHistoryId,
  academicYearId,
  amountToPay,
  transactionId,
}: {
  userId: string;
  payload: TCreateTuitionFeePaymentZodSchema;
  classHistoryId: string;
  academicYearId: string;
  amountToPay: Prisma.Decimal;
  transactionId: string;
}) =>
  prisma.$transaction(async (tx) => {
    const existing = await tx.studentFeePayment.findFirst({
      where: {
        class_history_id: classHistoryId,
        academic_year_id: academicYearId,
        fee_type: payload.fee_type,
        billing_frequency: payload.billing_frequency,
        billing_period_name: payload.billing_period_name ?? null,
      },
    });

    if (existing?.payment_status === OnlinePaymentStatus.SUCCESS) {
      throw new AppError(
        "This student fee has already been paid.",
        StatusCodes.CONFLICT,
      );
    }
    if (existing?.payment_status === OnlinePaymentStatus.PENDING) {
      throw new AppError(
        "A payment is already pending for this student fee.",
        StatusCodes.CONFLICT,
      );
    }

    const paymentData = {
      class_history_id: classHistoryId,
      academic_year_id: academicYearId,
      fee_type: payload.fee_type,
      billing_frequency: payload.billing_frequency,
      billing_period_name: payload.billing_period_name ?? null,
      billing_period_key: payload.billing_period_key ?? null,
      amount_paid: amountToPay,
      paid_at: null,
      online_payment_gateway: "SSLCOMMERZ",
      online_tran_id: transactionId,
      payment_status: OnlinePaymentStatus.PENDING,
      online_tran_date: null,
      online_cancel_reason: null,
      online_fail_reason: null,
    };

    if (existing) {
      const updated = await tx.studentFeePayment.update({
        where: { id: existing.id },
        data: {
          ...paymentData,
          updated_by_id: userId,
        },
      });

      await tx.auditLog.create({
        data: {
          entity_id: updated.id,
          entity_name: "studentFeePayment",
          action: "UPDATE",
          changed_by_id: userId,
          old_value: toAuditJson(existing),
          new_value: toAuditJson(updated),
        },
      });

      return updated;
    }

    const created = await tx.studentFeePayment.create({
      data: {
        ...paymentData,
        created_by_id: userId,
      },
    });

    await tx.auditLog.create({
      data: {
        entity_id: created.id,
        entity_name: "studentFeePayment",
        action: "CREATE",
        changed_by_id: userId,
        old_value: Prisma.JsonNull,
        new_value: toAuditJson(created),
      },
    });

    return created;
  });

// =========================================================
// Create Tuition Fee Payment Service Layer
// =========================================================
const createTuitionFeePayment = async (
  payload: TCreateTuitionFeePaymentZodSchema,
  userId: string,
) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      student_profile: {
        select: { id: true },
      },
    },
  });

  if (!user) {
    throw new AppError("User not found.", StatusCodes.NOT_FOUND);
  }
  if (!user.student_profile) {
    throw new AppError("Student profile not found.", StatusCodes.NOT_FOUND);
  }

  const classHistory = await prisma.classHistory.findFirst({
    where: {
      student_id: user.student_profile.id,
      academic_year: { academic_year_name: payload.academic_year_name },
    },
    select: { id: true, academic_year_id: true },
  });
  if (!classHistory) {
    throw new AppError(
      "Student class history for this academic year was not found.",
      StatusCodes.NOT_FOUND,
    );
  }

  const feeAssessment = await prisma.studentFeeAssessment.findFirst({
    where: {
      class_history_id: classHistory.id,
      fee_type: payload.fee_type,
      billing_frequency: payload.billing_frequency,
    },
    select: {
      is_applied: true,
      amount_to_pay: true,
    },
  });
  if (!feeAssessment) {
    throw new AppError(
      "Student fee assessment not found.",
      StatusCodes.NOT_FOUND,
    );
  }
  if (!feeAssessment.is_applied) {
    throw new AppError(
      "This student fee is not eligible for online payment.",
      StatusCodes.BAD_REQUEST,
    );
  }

  const existingPayment = await prisma.studentFeePayment.findFirst({
    where: {
      class_history_id: classHistory.id,
      academic_year_id: classHistory.academic_year_id,
      fee_type: payload.fee_type,
      billing_frequency: payload.billing_frequency,
      billing_period_name: payload.billing_period_name ?? null,
    },
  });
  if (
    existingPayment?.payment_status === OnlinePaymentStatus.SUCCESS 
  ) {
    throw new AppError(
      "This student fee has already been paid.",
      StatusCodes.CONFLICT,
    );
  }
  if (existingPayment?.payment_status === OnlinePaymentStatus.PENDING) {
    throw new AppError(
      "A payment is already pending for this student fee.",
      StatusCodes.CONFLICT,
    );
  }

  const {
    apiResponse,
    transactionId,
    classHistoryId,
    academicYearId,
    amountToPay,
  } = await sslCommerzInit({
    student_id: user.student_profile.id,
    amountToPay: feeAssessment.amount_to_pay,
    ...payload,
  });
console.log({apiResponse});
console.log(`status: `, apiResponse?.status)
  if (apiResponse?.status !== "SUCCESS" || !apiResponse?.sessionkey) {
    const failedReason = apiResponse?.failedreason;
    const errMsg =
      typeof failedReason === "string"
        ? failedReason
        : "Failed to initiate gateway session.";
    throw new AppError(errMsg, StatusCodes.BAD_GATEWAY);
  }

  const payment = await createOrRefreshPendingPayment({
    userId,
    payload,
    classHistoryId,
    academicYearId,
    amountToPay,
    transactionId,
  });

  return {
    apiResponse,
    tran_id: transactionId,
    studentId: user.student_profile.id,
    paymentId: payment.id,
  };
};

// =========================================================
// Confirm Tuition Fee Payment Service Layer
// =========================================================
const confirmTuitionFeePayment = async (
  payload: IConfirmTuitionFeePaymentPayload,
) => {
  const { verifiedData } = await verifySuccessfulSslPayment(
    payload.tran_id,
    payload.val_id,
  );

  return updateOnlinePaymentStatus(
    payload.tran_id,
    OnlinePaymentStatus.SUCCESS,
    parseTransactionDate(verifiedData.tran_date),
  );
};

// =========================================================
// IPN Tuition Fee Payment Service Layer
// =========================================================
const processIpnNotification = async (
  payload: IIpnTuitionFeePaymentPayload,
) => {
  if (payload.status !== "VALID") {
    return { processed: false, status: payload.status };
  }

  const { verifiedData, payment } = await verifySuccessfulSslPayment(
    payload.tran_id,
    payload.val_id,
  );
  let notifiedAmount: Prisma.Decimal;
  try {
    notifiedAmount = new Prisma.Decimal(payload.amount);
  } catch {
    throw new AppError(
      "SSLCommerz IPN returned an invalid transaction amount.",
      StatusCodes.BAD_REQUEST,
    );
  }
  if (!notifiedAmount.equals(payment.amount_paid)) {
    throw new AppError(
      "The IPN amount does not match the student fee.",
      StatusCodes.BAD_REQUEST,
    );
  }

  const updatedPayment = await updateOnlinePaymentStatus(
    payload.tran_id,
    OnlinePaymentStatus.SUCCESS,
    parseTransactionDate(verifiedData.tran_date),
  );
  return { processed: true, status: payload.status, payment: updatedPayment };
};

// =========================================================
// Fail Tuition Fee Payment Service Layer
// =========================================================
const failTuitionFeePayment = async (
  payload: IFailTuitionFeePaymentPayload,
) => {
  let transactionDate = new Date();
  if (payload.val_id) {
    const verifiedData = await validateSslPayment(payload.val_id);
    if (
      verifiedData.tran_id !== payload.tran_id ||
      verifiedData.status === "VALID" ||
      verifiedData.status === "VALIDATED"
    ) {
      throw new AppError(
        "SSLCommerz did not confirm this failed payment transaction.",
        StatusCodes.BAD_REQUEST,
      );
    }
    transactionDate = parseTransactionDate(verifiedData.tran_date);
  }

  const reason =
    payload.fail_reason ??
    payload.error_reason ??
    payload.error ??
    payload.reason ??
    "Payment failed at the payment gateway.";

  return updateOnlinePaymentStatus(
    payload.tran_id,
    OnlinePaymentStatus.FAILED,
    transactionDate,
    reason,
  );
};

// =========================================================
// Cancel Tuition Fee Payment Service Layer
// =========================================================
const cancelTuitionFeePayment = async (
  payload: ICancelTuitionFeePaymentPayload,
) => {
  const reason =
    payload.cancel_reason ??
    payload.error_reason ??
    payload.error ??
    payload.reason ??
    "Payment was cancelled.";

  return updateOnlinePaymentStatus(
    payload.tran_id,
    OnlinePaymentStatus.CANCELLED,
    new Date(),
    reason,
  );
};

export const tuitionFeePaymentServices = {
  createTuitionFeePayment,
  confirmTuitionFeePayment,
  failTuitionFeePayment,
  cancelTuitionFeePayment,
  processIpnNotification,
};
