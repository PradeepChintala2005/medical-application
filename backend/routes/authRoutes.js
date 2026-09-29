import {Router} from 'express'

import {registerUser,verifyOtpUser} from '../controllers/authController.js'

const router = Router()

router.post("/register",registerUser); 
router.post("/verify-otp",verifyOtpUser);

export default router;