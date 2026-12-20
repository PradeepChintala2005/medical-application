import {Router} from 'express'

import {registerUser,verifyOtpUser,resendOtpUser,loginUser} from '../controllers/authController.js'

import authMiddleware from "../middleware/authMiddleware.js";


const router = Router()

router.post("/register",registerUser); 
router.post("/verify-otp",verifyOtpUser);
router.post("/resend-otp",resendOtpUser);
router.post("/login",loginUser)
router.get("/protected", authMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        message: "You accessed a protected route!",
        user: req.user
    });
});
export default router;