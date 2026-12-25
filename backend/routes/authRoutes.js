import {Router} from 'express'

import {registerUser,verifyOtpUser,resendOtpUser,loginUser} from '../controllers/authController.js'

import authMiddleware from "../middleware/authMiddleware.js";

import authorizeRoles from '../middleware/roleMiddleware.js';

import {changePasswordController, profileController,updateProfileController} from '../controllers/profileController.js';

import {forgotPasswordController, verifyResetOtpController, resetPasswordController} from "../controllers/passwordResetController.js";

const router = Router()

router.post("/register",registerUser); 

router.post("/verify-otp",verifyOtpUser);

router.post("/resend-otp",resendOtpUser);

router.post("/login",loginUser);

router.get("/profile",authMiddleware,profileController);

router.patch("/profile",authMiddleware,updateProfileController);

router.patch("/change-password",authMiddleware,changePasswordController);

router.post("/forgot-password", forgotPasswordController);

router.post("/verify-reset-otp", verifyResetOtpController);

router.post("/reset-password", resetPasswordController);

router.get(
    "/admin-test",
    authMiddleware,
    authorizeRoles("admin"),
    (req, res) => {
        res.json({ message: "Welcome Admin" });
    }
);

router.get(
    "/doctor-test",
    authMiddleware,
    authorizeRoles("doctor"),
    (req, res) => {
        res.json({ message: "Welcome Doctor" });
    }
);

router.get(
    "/patient-test",
    authMiddleware,
    authorizeRoles("patient"),
    (req, res) => {
        res.json({ message: "Welcome Patient" });
    }
);

export default router;