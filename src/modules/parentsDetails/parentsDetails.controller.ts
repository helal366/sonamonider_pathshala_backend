import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { catchAsync } from "../../utils/catchAsync.js";
import { AppError } from "../../helperFunctions/globalError/globalErrorHelperFunction.js";

import {
  TConnectParentsDetailsZodSchema,
  TCreateParentsDetailsZodSchema,
  TParentsDetailsUserIdParamsZodSchema,
  TUpdateParentsDetailsFieldPayload,
} from "./parentsDetails.zodValidation.js";

import { parentsDetailsServices } from "./parentsDetails.service.js";
import { sendResponse } from "../../utils/sendResponse.js";

// ======================================================
// CREATE PARENTS DETAILS CONTROLLER
// ======================================================

const createParentsDetails = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const loggedInUser = req.user;

    if (!loggedInUser) {
      throw new AppError("Please login.", StatusCodes.UNAUTHORIZED);
    }

    const payload: TCreateParentsDetailsZodSchema = req.body;

    const result = await parentsDetailsServices.createParentsDetails(
      payload,
      loggedInUser,
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.CREATED,
      message: "Parents details created successfully.",
      data: result,
    });
  },
);

// ======================================================
// CONNECT PARENTS DETAILS CONTROLLER
// ======================================================

const connectParentsDetails = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const loggedInUser = req.user;

    if (!loggedInUser) {
      throw new AppError("Please login.", StatusCodes.UNAUTHORIZED);
    }

    const payload: TConnectParentsDetailsZodSchema = req.body;

    const result = await parentsDetailsServices.connectParentsDetails(
      payload,
      loggedInUser,
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Parents details connected successfully.",
      data: result,
    });
  },
);

// ======================================================
// UPDATE PARENTS DETAILS SINGLE FIELD CONTROLLER
// ======================================================
const updateParentsDetailsField = catchAsync(
  async (req: Request<TParentsDetailsUserIdParamsZodSchema>, res: Response) => {
    const loggedInUser = req.user;
    if (!loggedInUser) {
      throw new AppError("Please login.", StatusCodes.UNAUTHORIZED);
    }

    const payload: TUpdateParentsDetailsFieldPayload = req.body;
    const { id } = req.params;
    const result = await parentsDetailsServices.updateParentsDetailsField(
      payload,
      loggedInUser,
      id,
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Parents details updated successfully.",
      data: result,
    });
  },
);

// ======================================================
// DISCONNECT PARENTS DETAILS CONTROLLER
// ======================================================
const disconnectParentsDetails = catchAsync(
  async (req: Request<TParentsDetailsUserIdParamsZodSchema>, res: Response) => {
    const loggedInUser = req.user;

    if (!loggedInUser) {
      throw new AppError("Please login.", StatusCodes.UNAUTHORIZED);
    }

    const { id } = req.params;

    const result = await parentsDetailsServices.disconnectParentsDetails(
      id,
      loggedInUser,
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Parents details disconnected successfully.",
      data: result,
    });
  },
);

// ======================================================
// EXPORT
// ======================================================

export const parentsDetailsController = {
  createParentsDetails,
  connectParentsDetails,
  updateParentsDetailsField,
  disconnectParentsDetails,
};
