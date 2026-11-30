import { envVars } from "../../config/index.js";
import { v4 as uuidv4 } from "uuid";
import SSLCommerzPayment from "sslcommerz-lts";
import { BACKEND_URL } from "../../helperFunctions/helpers/helperFunctions.js";
import { findData } from "./findData.js";
import { BillingFrequency, Month, Prisma, StudentFeeType } from "#db-client";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";
import { StatusCodes } from "http-status-codes";
interface ISSLCOMMERZ_INIT_PAYLOAD {
  student_id: string;
  fee_type: StudentFeeType;
  billing_frequency: BillingFrequency;
  academic_year_name: string;
  amountToPay: Prisma.Decimal;
  billing_period_name?: Month;
  billing_period_key?: string | null;
}

export const sslCommerzInit = async ({
  student_id,
  academic_year_name,
  fee_type,
  billing_frequency,
  amountToPay,
  billing_period_name,
  billing_period_key,
}: ISSLCOMMERZ_INIT_PAYLOAD) => {
  const {
    studentClassHistory,
    studentName,
    studentEmail,
    studentMobileNmber,
    postCode,
    address,
    thana,
    district,
    country,
  } = await findData({ student_id, academic_year_name });

  if (!studentClassHistory) {
    throw new AppError(
      `Student class history for academic year ${academic_year_name} not found.`,
      StatusCodes.NOT_FOUND,
    );
  }

  const section = studentClassHistory?.section;
  const version = studentClassHistory?.version;
  const department = studentClassHistory?.department;
  const shift = studentClassHistory?.shift;
  const class_name = studentClassHistory?.class.class_name;
  const classHistoryId = studentClassHistory.id;

  const currentBackendUrl = BACKEND_URL;
  const store_id = envVars.SSL_COMMERZ_STORE_ID;
  const store_passwd = envVars.SSL_COMMERZ_STORE_PASSWORD;
  const isLive = envVars.NODE_ENV === "production";
  const transactionId = `TXN-${uuidv4().substring(0, 8).toUpperCase()}`;
  const initiate = {
    store_id,
    store_passwd,
    total_amount: amountToPay.toString(),
    currency: "BDT",
    tran_id: transactionId, // use unique tran_id for each api call
    success_url: `${currentBackendUrl}/api/v1/smps/tuition_fee/confirm`, // Added tracking query parameters
    fail_url: `${currentBackendUrl}/api/v1/smps/tuition_fee/fail`,
    cancel_url: `${currentBackendUrl}/api/v1/smps/tuition_fee/cancel`,
    ipn_url: `${currentBackendUrl}/api/v1/smps/tuition_fee/ipn`,
    shipping_method: "NO",
    product_name: fee_type,
    product_category: billing_frequency,
    product_profile: "general",
    cus_name: studentName,
    cus_email: studentEmail,
    cus_add1: address ?? "Dhaka",
    cus_city: thana ?? "Dhaka",
    cus_state: district ?? "Dhaka",
    cus_postcode: postCode ?? "1000",
    cus_country: country ?? "Bangladesh",
    cus_phone: studentMobileNmber,

    // CRITICAL: Pass your relations through SSLCommerz variables
    value_a: `fee_type:${fee_type} billing_frequency:${billing_frequency}`,
    value_b: billing_period_name
      ? `billing_period_name:${billing_period_name}`
      : billing_period_key
        ? `billing_period_key:${billing_period_key}`
        : "",
    value_c: billing_frequency,
    value_d: classHistoryId,
  };
  const sslcz = new SSLCommerzPayment(store_id, store_passwd, isLive);
  const apiResponse = await sslcz.init(initiate);
  return {
    apiResponse,
    transactionId,
    classHistoryId,
    academicYearId: studentClassHistory.academic_year_id,
    amountToPay,
  };
};
