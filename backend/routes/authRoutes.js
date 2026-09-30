import {Router} from 'express'

import {registerUser,verifyOtpUser,resendOtpUser,loginUser} from '../controllers/authController.js'

const router = Router()

router.post("/register",registerUser); 
router.post("/verify-otp",verifyOtpUser);
router.post("/resend-otp",resendOtpUser);
router.post("/login",loginUser)
export default router;