import { Request, Response } from "express"
import { catchAsync } from "../../utils/catchAsync.js"
import { tuitionFeePaymentServices } from "./tuitionFeePayment.service.js";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";
import { StatusCodes } from "http-status-codes";
import { sendResponse } from "../../utils/sendResponse.js";

// =========================================================
// Create Tuition Fee Payment Controller
// =========================================================
const createTuitionFeePayment = catchAsync(async(req:Request, res:Response)=>{
    if(!req.user){
        throw new AppError(`Please login.`, StatusCodes.BAD_REQUEST)
    }
    const payload = req.body;
    const student_user = req.user;
    const user_id = student_user.user_id
    const result =
    await tuitionFeePaymentServices.createTuitionFeePayment(
        payload,
        user_id
    );

    const paymentGatewayURL= result.apiResponse.GatewayPageURL;
    const transactionId = result.tran_id
    const status = result.apiResponse.status;
    const sessionKey = result.apiResponse.sessionkey;
    const allGateways = result.apiResponse.desc;
    sendResponse(res,{
        success: true,
        statusCode: StatusCodes.OK,
        message: ``,
        data: {
            paymentGatewayURL,
            status,
            sessionKey,
            allGateways,
            userId: user_id,
            studentId: result.studentId,
            transactionId,
            paymentId: result.paymentId,
        }
    })
});

// =========================================================
// Confirm Tuition Fee Payment Controller
// =========================================================
const confirmTuitionFeePayment = catchAsync(async(req:Request, res:Response)=>{
    const sslcommerzReturnData = req.body;
    const result = await tuitionFeePaymentServices.confirmTuitionFeePayment(sslcommerzReturnData)
    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: `Payment Confirmed.`,
        data: {
            sslcommerzReturnData,
            result
        }
    })
})

// =========================================================
// Fail Tuition Fee Payment Controller
// =========================================================
const failTuitionFeePayment = catchAsync(async(req:Request, res:Response)=>{
    const sslcommerzReturnData = req.body;

    const result = await tuitionFeePaymentServices.failTuitionFeePayment(sslcommerzReturnData)
    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: `Payment failed.`,
        data: {
            sslcommerzReturnData,
            result
        }
    })
})

// =========================================================
// Cancel Tuition Fee Payment Controller
// =========================================================
const cancelTuitionFeePayment = catchAsync(async(req:Request, res:Response)=>{
    const sslcommerzReturnData = req.body;
    const result = await tuitionFeePaymentServices.cancelTuitionFeePayment(sslcommerzReturnData)
    sendResponse(res, {
        success: true,
        statusCode: StatusCodes.OK,
        message: `Payment canceled.`,
        data: {
            sslcommerzReturnData,
            result
        }
    })
})

// =========================================================
// IPN Tuition Fee Payment Controller
// =========================================================
const processIpnNotification = catchAsync(
  async (req: Request, res: Response) => {
    const result = await tuitionFeePaymentServices.processIpnNotification(req.body);
    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: result.processed
        ? "IPN received and payment verified."
        : "IPN received; non-success payment status was not changed.",
      data: result,
    });
  },
);

export const tuitionFeePaymentController = {
    createTuitionFeePayment,
    confirmTuitionFeePayment,
    failTuitionFeePayment,
    cancelTuitionFeePayment,
    processIpnNotification,
}