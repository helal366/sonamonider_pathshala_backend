import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { helperFunctions } from "../../helperFunctions/helpers/helperFunctions.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { classHistoryServices } from "./classHistory.service.js";
import {
  TClassHistoryFilterQueryZodSchema,
  TClassHistoryIdParamsZodSchema,
} from "./classHistory.zodValidation.js";

const getAllClassHistories = catchAsync(
  async (
    req: Request<Record<string, never>, unknown, unknown, TClassHistoryFilterQueryZodSchema>,
    res: Response
  ) => {
    helperFunctions.requiredUser(req);
    const filters: TClassHistoryFilterQueryZodSchema = req.query;
    const result = await classHistoryServices.getAllClassHistories(filters);
    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Class histories retrieved successfully.",
      data: result,
    });
  },
);

const getClassHistoryById = catchAsync(
  async (req: Request<TClassHistoryIdParamsZodSchema>, res: Response) => {
    helperFunctions.requiredUser(req);
    const result = await classHistoryServices.getClassHistoryById(
      req.params.id,
    );
    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Class history retrieved successfully.",
      data: result,
    });
  },
);


export const classHistoryController = {
  getAllClassHistories,
  getClassHistoryById,
};
