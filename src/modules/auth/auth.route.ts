import { Router } from "express";
import { authController } from "./auth.controller.js";
import { validateZodSchema } from "../../middlewares/validateZodSchema.js";
import { loginZodSchema, logoutZodSchema } from "./auth.zodValidation.js";
import { userAuth } from "../../middlewares/userAuth.js";

const router = Router();

router.post("/login", validateZodSchema(loginZodSchema), authController.login);

router.post(
  "/logout",
  validateZodSchema(logoutZodSchema),
  authController.logout,
);

router.get(
  "/get_me",
  userAuth(),
  authController.getMe
)
export const authRouter: Router = router;
