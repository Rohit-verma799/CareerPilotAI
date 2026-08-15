import express from "express";
import {
  registerHandler,
  loginHandler,
  logoutHandler,
  userDataHandler,
  googleLogin,
  forgotPasswordHandler,
  resetPasswordHandler,
  updateProfileHandler,
  changePasswordHandler,
  refreshTokenHandler,
} from "../Controllers/auth.controller.js";
import { protectRoute } from "../utils/auth.helper.js";

const router = express.Router();

router.post("/register", registerHandler);
router.post("/login", loginHandler);
router.post("/logout", logoutHandler);
router.get("/me", protectRoute, userDataHandler);
router.post("/googleLogin", googleLogin);
router.post("/google-session", googleLogin);
router.post("/forgot-password", forgotPasswordHandler);
router.post("/reset-password", resetPasswordHandler);
router.put("/profile", protectRoute, updateProfileHandler);
router.post("/change-password", protectRoute, changePasswordHandler);
router.post("/refresh", protectRoute, refreshTokenHandler);

export default router;