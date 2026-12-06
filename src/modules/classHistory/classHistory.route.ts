import { Role } from "#db-client";
import { Router } from "express";
import { userAuth } from "../../middlewares/userAuth.js";
import { validateZodParams, validateZodQuery } from "../../middlewares/validateZodSchema.js";
import { classHistoryController } from "./classHistory.controller.js";
import { classHistoryZodSchema } from "./classHistory.zodValidation.js";

const router = Router();
const classHistoryRoles = [
  Role.SUPER_ADMIN,
  Role.ADMIN,
  Role.TEACHER_ADMIN,
  Role.MANAGEMENT,
];



router.get(
  "/",
  userAuth(...classHistoryRoles),
  validateZodQuery(classHistoryZodSchema.classHistoryFilterQueryZodSchema),
  classHistoryController.getAllClassHistories,
);

router.get(
  "/:id",
  userAuth(...classHistoryRoles),
  validateZodParams(classHistoryZodSchema.classHistoryIdParamsZodSchema),
  classHistoryController.getClassHistoryById,
);

export const classHistoryRouter: Router = router;
