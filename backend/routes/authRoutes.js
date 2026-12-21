import {Router} from 'express'

import {registerUser,verifyOtpUser,resendOtpUser,loginUser} from '../controllers/authController.js'

import authMiddleware from "../middleware/authMiddleware.js";

import {changePasswordController, profileController,updateProfileController} from '../controllers/profileController.js';

const router = Router()

router.post("/register",registerUser); 
router.post("/verify-otp",verifyOtpUser);
router.post("/resend-otp",resendOtpUser);
router.post("/login",loginUser)
router.get("/profile",authMiddleware,profileController);
router.patch("/profile",authMiddleware,updateProfileController)
router.patch("/change-password",authMiddleware,changePasswordController);

export default router;