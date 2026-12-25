import crypto from "crypto";
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import PasswordReset from "../models/PasswordReset.js";
import { sendPasswordResetEmail } from "./emailService.js";

// 1. FORGOT PASSWORD
const forgotPassword = async (email) => {
    const user = await User.findOne({ email });

    if (!user) {
        return {
            success: true,
            message: "If the account exists, a password reset OTP will be sent."
        };
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    let resetRecord = await PasswordReset.findOne({
        userId: user._id
    });

    if (resetRecord) {
        resetRecord.otpHash = hashedOtp;
        resetRecord.expiresAt = expiresAt;
        resetRecord.attempts = 0;
        resetRecord.verified = false;
        resetRecord.resetTokenHash = null;
        resetRecord.resetTokenExpiresAt = null;
        resetRecord.resetTokenUsed = false;

        await resetRecord.save();
    } else {
        resetRecord = await PasswordReset.create({
            userId: user._id,
            otpHash: hashedOtp,
            expiresAt,
            attempts: 0,
            verified: false,
            resetTokenUsed: false
        });
    }

    try {
        await sendPasswordResetEmail(user.email, otp);
    } catch (error) {
        await PasswordReset.deleteOne({ _id: resetRecord._id });
        throw error;
    }

    return {
        success: true,
        message: "If the account exists, a password reset OTP will be sent."
    };
};


// 2. VERIFY RESET OTP
const verifyResetOtp = async (email, otp) => {
    const user = await User.findOne({ email });

    if (!user) {
        return {
            success: false,
            message: "Invalid or expired OTP"
        };
    }

    const resetRecord = await PasswordReset.findOne({
        userId: user._id
    });

    if (!resetRecord) {
        return {
            success: false,
            message: "Invalid or expired OTP"
        };
    }

    if (resetRecord.verified) {
        return {
            success: false,
            message: "OTP already verified"
        };
    }

    if (resetRecord.expiresAt < new Date()) {
        return {
            success: false,
            message: "OTP has expired"
        };
    }

    if (resetRecord.attempts >= 5) {
        return {
            success: false,
            message: "Maximum OTP attempts exceeded. Request a new OTP."
        };
    }

    if (!/^\d{6}$/.test(otp)) {
        return {
            success: false,
            message: "Invalid OTP"
        };
    }

    const isValidOtp = await bcrypt.compare(
        otp,
        resetRecord.otpHash
    );

    if (!isValidOtp) {
        resetRecord.attempts += 1;
        await resetRecord.save();

        return {
            success: false,
            message: "Incorrect OTP"
        };
    }

    // Generate secure reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Hash reset token before storing
    const resetTokenHash = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    resetRecord.verified = true;
    resetRecord.resetTokenHash = resetTokenHash;
    resetRecord.resetTokenExpiresAt =
        new Date(Date.now() + 5 * 60 * 1000);
    resetRecord.resetTokenUsed = false;

    await resetRecord.save();

    return {
        success: true,
        message: "OTP verified successfully",
        resetToken
    };
};


// 3. RESET PASSWORD
const resetPassword = async (email, resetToken, newPassword) => {
    const user = await User.findOne({ email });

    if (!user) {
        return {
            success: false,
            message: "Invalid or expired reset authorization"
        };
    }

    const resetRecord = await PasswordReset.findOne({
        userId: user._id
    });

    if (
        !resetRecord ||
        !resetRecord.verified ||
        resetRecord.resetTokenUsed ||
        !resetRecord.resetTokenHash ||
        !resetRecord.resetTokenExpiresAt ||
        resetRecord.resetTokenExpiresAt < new Date()
    ) {
        return {
            success: false,
            message: "Invalid or expired reset authorization"
        };
    }

    // Validate token format
    if (!/^[a-f0-9]{64}$/.test(resetToken)) {
        return {
            success: false,
            message: "Invalid reset token"
        };
    }

    // Hash received token
    const tokenHash = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    if (tokenHash !== resetRecord.resetTokenHash) {
        return {
            success: false,
            message: "Invalid reset token"
        };
    }

    // Validate new password
    if (!newPassword || newPassword.length < 8) {
        return {
            success: false,
            message: "Password must contain at least 8 characters"
        };
    }

    // Prevent reusing current password
    const isSamePassword = await bcrypt.compare(
        newPassword,
        user.password
    );

    if (isSamePassword) {
        return {
            success: false,
            message: "New password must be different"
        };
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    user.passwordChangedAt = new Date();

    await user.save();

    // Invalidate reset authorization
    resetRecord.resetTokenUsed = true;
    resetRecord.resetTokenHash = null;
    resetRecord.resetTokenExpiresAt = null;
    resetRecord.verified = false;

    await resetRecord.save();

    return {
        success: true,
        message: "Password reset successfully"
    };
};


export {
    forgotPassword,
    verifyResetOtp,
    resetPassword
};
