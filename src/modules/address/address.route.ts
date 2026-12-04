import express, { Router } from "express";
import { userAuth } from "../../middlewares/userAuth.js";
import {
  validateZodParams,
  validateZodSchema,
} from "../../middlewares/validateZodSchema.js";
import { addressZodSchema } from "./address.zodValidation.js";
import { userAddressController } from "./address.controller.js";
import { Role } from "#db-client";

const router: Router = express.Router();

// ==========================================
// CREATE ADDRESS ROUTE
// ==========================================
router.post(
  "/address/create_address",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodSchema(addressZodSchema.createAddressZodSchema),
  userAddressController.createAddress,
);

// ============================================================
// DELETE COMPLETE ADDRESS ROUTE
// ============================================================
router.delete(
  "/address/delete_address/:required_id",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodParams(addressZodSchema.addressOwnerIdParamsZodSchema),
  validateZodSchema(addressZodSchema.deleteAddressZodSchema),
  userAddressController.deleteAddress,
);

// ============================================================
// UPDATE SINGLE ADDRESS FIELD ROUTE
// ============================================================
router.patch(
  "/address/update_address_field/:required_id",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodParams(addressZodSchema.addressOwnerIdParamsZodSchema),
  validateZodSchema(addressZodSchema.updateAddressFieldZodSchema),
  userAddressController.updateUserAddressField,
);

// ============================================================
// GET ALL ADDRESSES ROUTE
// ============================================================
router.get(
  "/address/get_all_addresses",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  userAddressController.getAllAddresses,
);

// ============================================================
// GET SINGLE ADDRESS BY ADDRESS ID ROUTE
// ============================================================
router.get(
  "/address/get_address/:address_id",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodParams(addressZodSchema.addressIdParamsZodSchema),
  userAddressController.getAddressById,
);

// ============================================================
// GET PRESENT AND PERMANENT ADDRESSES BY OWNER ID ROUTE
// ============================================================
router.get(
  "/address/get_addresses/:required_id",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodParams(addressZodSchema.addressOwnerIdParamsZodSchema),
  validateZodSchema(addressZodSchema.getAddressOwnerZodSchema),
  userAddressController.getAddressesByOwnerId,
);

// ============================================================
// UPDATE COMPLETE ADDRESS ROUTE
// ============================================================
router.patch(
  "/address/update_address/:required_id",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodParams(addressZodSchema.addressOwnerIdParamsZodSchema),
  validateZodSchema(addressZodSchema.updateAddressZodSchema),
  userAddressController.updateAddress,
);

export const userAddressRouter = router;
