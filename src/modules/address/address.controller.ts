import { NextFunction, Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync.js";
import { helperFunctions } from "../../helperFunctions/helpers/helperFunctions.js";
import { TLoggedInUser } from "../../commonInterfaces/interfaces.js";
import { sendResponse } from "../../utils/sendResponse.js";
import { StatusCodes } from "http-status-codes";
import { userAddressServices } from "./address.service.js";
import {
  TAddressIdParamsZodSchema,
  TAddressOwnerIdParamsZodSchema,
  TGetAddressOwnerZodSchema,
  TUpdateAddressFieldZodSchema,
  TUpdateAddressZodSchema,
} from "./address.zodValidation.js";

// ============================================================
// CREATE ADDRESS CONTROLLER
// ============================================================
const createAddress = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const loggedInUser: TLoggedInUser = helperFunctions.requiredUser(req);
    const payload = req.body;

    const result = await userAddressServices.createAddress(
      loggedInUser,
      payload,
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: `Address created successfully.`,
      data: result,
    });
  },
);

// ============================================================
// DELETE ADDRESS CONTROLLER
// ============================================================
const deleteAddress = catchAsync(
  async (req: Request<TAddressOwnerIdParamsZodSchema>, res: Response) => {
    const loggedInUser: TLoggedInUser = helperFunctions.requiredUser(req);
    const payload = req.body;
    const { required_id } = req.params;

    const result = await userAddressServices.deleteAddress(
      loggedInUser,
      payload,
      required_id,
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: `Address deleted successfully.`,
      data: result,
    });
  },
);

// ============================================================
// UPDATE ADDRESS FIELD CONTROLLER
// ============================================================
const updateUserAddressField = catchAsync(
  async (req: Request<TAddressOwnerIdParamsZodSchema>, res: Response) => {
    const loggedInUser: TLoggedInUser = helperFunctions.requiredUser(req);
    const payload:TUpdateAddressFieldZodSchema = req.body;
    const { required_id } = req.params;

    const result = await userAddressServices.updateUserAddressFiled(
      loggedInUser,
      payload,
      required_id,
    );
    const value = payload.field;
    const fieldName = value.charAt(0).toUpperCase() + value.slice(1)

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: `${fieldName} updated successfully`,
      data: result,
    });
  },
);

// ============================================================
// GET ALL ADDRESSES CONTROLLER
// ============================================================
const getAllAddresses = catchAsync(
  async (req: Request, res: Response) => {
    helperFunctions.requiredUser(req);
    const result = await userAddressServices.getAllAddresses();

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Addresses retrieved successfully.",
      data: result,
    });
  },
);

// ============================================================
// GET ADDRESS BY ADDRESS ID CONTROLLER
// ============================================================
const getAddressById = catchAsync(
  async (req: Request<TAddressIdParamsZodSchema>, res: Response) => {
    helperFunctions.requiredUser(req);
    const { address_id } = req.params;
    const result = await userAddressServices.getAddressById(address_id);

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Address details retrieved successfully.",
      data: result,
    });
  },
);

// ============================================================
// GET ADDRESSES BY OWNER ID CONTROLLER
// ============================================================
const getAddressesByOwnerId = catchAsync(
  async (
    req: Request<TAddressOwnerIdParamsZodSchema>,
    res: Response,
  ) => {
    helperFunctions.requiredUser(req);
    const payload: TGetAddressOwnerZodSchema = req.body;
    const { required_id } = req.params;
    const result = await userAddressServices.getAddressesByOwnerId(
      payload.owner_type,
      required_id,
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Addresses retrieved successfully.",
      data: result,
    });
  },
);

// ============================================================
// UPDATE COMPLETE ADDRESS CONTROLLER
// ============================================================
const updateAddress = catchAsync(
  async (req: Request<TAddressOwnerIdParamsZodSchema>, res: Response) => {
    const loggedInUser: TLoggedInUser = helperFunctions.requiredUser(req);
    const payload: TUpdateAddressZodSchema = req.body;
    const { required_id } = req.params;
    const result = await userAddressServices.updateAddress(
      loggedInUser,
      payload,
      required_id,
    );

    sendResponse(res, {
      success: true,
      statusCode: StatusCodes.OK,
      message: "Address updated successfully.",
      data: result,
    });
  },
);

export const userAddressController = {
  createAddress,
  deleteAddress,
  updateUserAddressField,
  getAllAddresses,
  getAddressById,
  getAddressesByOwnerId,
  updateAddress,
};
