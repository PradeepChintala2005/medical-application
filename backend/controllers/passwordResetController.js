
import {
    forgotPassword,
    verifyResetOtp,
    resetPassword
} from "../services/passwordResetService.js";

const forgotPasswordController = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const result = await forgotPassword(email);

        return res.status(200).json(result);

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request"
        });
    }
};


const verifyResetOtpController = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        const result = await verifyResetOtp(email, otp);

        if (!result.success) {
            return res.status(400).json(result);
        }

        return res.status(200).json(result);

    } catch (error) {
        console.error("Verify reset OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


const resetPasswordController = async (req, res) => {
    try {
        const { email, resetToken, newPassword } = req.body;

        if (!email || !resetToken || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Email, reset token and new password are required"
            });
        }

        const result = await resetPassword(
            email,
            resetToken,
            newPassword
        );

        if (!result.success) {
            return res.status(400).json(result);
        }

        return res.status(200).json(result);

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};


export {
    forgotPasswordController,
    verifyResetOtpController,
    resetPasswordController
};
