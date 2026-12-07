import { Router } from "express";
import { parentsDetailsController } from "./parentsDetails.controller.js";
import {
  validateZodParams,
  validateZodSchema,
} from "../../middlewares/validateZodSchema.js";
import { userAuth } from "../../middlewares/userAuth.js";
import { parentsDetailsZodSchema } from "./parentsDetails.zodValidation.js";
import { Role } from "#db-client";

const router = Router();

// ====================================================
// CREATE PARENTS DETAILS ROUTE
// ====================================================
router.post(
  "/create_parents_details",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodSchema(parentsDetailsZodSchema.createParentsDetailsZodSchema),
  parentsDetailsController.createParentsDetails,
);

// ====================================================
// CONNECT PARENTS DETAILS ROUTE
// ====================================================
router.post(
  "/connect_parents_details",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodSchema(parentsDetailsZodSchema.connectParentsDetailsZodSchema),
  parentsDetailsController.connectParentsDetails,
);

// ====================================================
// DISCONNECT PARENTS DETAILS ROUTE
// ====================================================
router.patch(
  "/disconnect_parents_details/:id",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodParams(parentsDetailsZodSchema.parentsDetailsUserIdParamsZodSchema),
  parentsDetailsController.disconnectParentsDetails,
);

// ====================================================
// UPDATE A SINGLE PARENTS DETAILS FIELD ROUTE
// ====================================================
router.patch(
  "/update_parents_details_field/:id",
  userAuth(Role.SUPER_ADMIN, Role.ADMIN, Role.TEACHER_ADMIN),
  validateZodParams(parentsDetailsZodSchema.parentsDetailsUserIdParamsZodSchema),
  validateZodSchema(parentsDetailsZodSchema.updateParentsDetailsFieldZodSchema),
  parentsDetailsController.updateParentsDetailsField,
);

export const parentsDetailsRouter: Router = router;
