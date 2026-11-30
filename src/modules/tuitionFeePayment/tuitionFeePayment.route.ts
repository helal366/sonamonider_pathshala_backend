import { Router } from "express";
import { userAuth } from "../../middlewares/userAuth.js";
import { Role } from "#db-client";
import { tuitionFeePaymentController } from "./tuitionFeePayment.controller.js";
import { validateZodSchema } from "../../middlewares/validateZodSchema.js";
import { tuitionFeePaymentZodSchema } from "./tuitionFeePayment.zodSchema.js";

const router = Router();

// =========================================================
// Create Tuition Fee Payment Route
// =========================================================
router.post(
  "/tuition_fee_payment/init",
  userAuth(Role.STUDENT),
  validateZodSchema(tuitionFeePaymentZodSchema.createTuitionFeePaymentZodSchema),
  tuitionFeePaymentController.createTuitionFeePayment,
);

// =========================================================
// Confirm Tuition Fee Payment Route
// =========================================================
router.post(
  "/confirm",
  validateZodSchema(tuitionFeePaymentZodSchema.confirmTuitionFeePaymentZodSchema),
  tuitionFeePaymentController.confirmTuitionFeePayment,
);

// =========================================================
// Fail Tuition Fee Payment Route
// =========================================================
router.post(
  "/fail",
  validateZodSchema(tuitionFeePaymentZodSchema.failTuitionFeePaymentZodSchema),
  tuitionFeePaymentController.failTuitionFeePayment,
);

// =========================================================
// Cancel Tuition Fee Payment Route
// =========================================================
router.post(
  "/cancel",
  validateZodSchema(tuitionFeePaymentZodSchema.cancelTuitionFeePaymentZodSchema),
  tuitionFeePaymentController.cancelTuitionFeePayment,
);

// =========================================================
// SSLCommerz IPN Route
// =========================================================
router.post(
  "/ipn",
  validateZodSchema(tuitionFeePaymentZodSchema.ipnTuitionFeePaymentZodSchema),
  tuitionFeePaymentController.processIpnNotification,
);

export const tuitionFeePaymentRouter: Router = router;
