import bcrypt from "bcryptjs";
import User from "../models/User.js";
import EmailVerification from "../models/EmailVerification.js";
import {sendVerificationEmail} from "./emailService.js";
import jwt from "jsonwebtoken";

const register = async (name, email, password, dob) => {
    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return {
            success: false,
            message: "Email Already Exists"
        };
    }

    let user = null;
    let emailVerification = null;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        user = await User.create({
            name,
            email,
            password: hashedPassword,
            dob,
            role: "patient",
            isVerified: false
        });

        const otpString = String(
            Math.floor(Math.random() * 1000000)
        );

        const otp = otpString.padStart(6, "0");

        const hashedOtp = await bcrypt.hash(otp, 10);

        emailVerification = await EmailVerification.create({
            userId: user._id,
            otpHash: hashedOtp,
            expiresAt: Date.now() + 60 * 1000,
            attempts: 0
        });

        await sendVerificationEmail(email, otp);

        return {
            success: true,
            message:
                "Registration successful. Please check your email for the verification OTP."
        };

    } catch (error) {
        if (user) {
            await User.deleteOne({
                _id: user._id
            });
        }

        if (emailVerification) {
            await EmailVerification.deleteOne({
                _id: emailVerification._id
            });
        }

        throw error;
    }
};

const verifyOtp = async (email, otp) => {
    const user = await User.findOne({ email });

    if (!user) {
        return {
            success: false,
            message: "Email Not Found"
        };
    }

    const emailVerification = await EmailVerification.findOne({
        userId: user._id
    });

    if (!emailVerification) {
        return {
            success: false,
            message: "OTP Not Found or Already Used"
        };
    }

    if (Date.now() >= emailVerification.expiresAt) {
        return {
            success: false,
            message: "Invalid or Expired OTP"
        };
    }

    const isMatch = await bcrypt.compare(
        otp,
        emailVerification.otpHash
    );

    if (!isMatch) {
        return {
            success: false,
            message: "Invalid OTP"
        };
    }

    user.isVerified = true;

    await user.save();

    await EmailVerification.deleteOne({
        _id: emailVerification._id
    });

    return {
        success: true,
        message: "Email Verified Successfully"
    };
};

const resendOtp = async (email) => {
    const user = await User.findOne({ email });

    if (!user) {
        return {
            success: false,
            message: "User Not Found"
        };
    }

    if (user.isVerified) {
        return {
            success: false,
            message: "User Already Verified"
        };
    }

    const otpString = String(
        Math.floor(Math.random() * 1000000)
    );

    const newOtp = otpString.padStart(6, "0");

    const newHashedOtp = await bcrypt.hash(newOtp, 10);

    await sendVerificationEmail(email, newOtp);
    
    const otpRecord = await EmailVerification.findOne({
        userId: user._id
    });

    if (otpRecord) {
        otpRecord.otpHash = newHashedOtp;
        otpRecord.expiresAt = Date.now() + 60 * 1000;
        otpRecord.attempts = 0;

        await otpRecord.save();
    } else {
        await EmailVerification.create({
            userId: user._id,
            otpHash: newHashedOtp,
            expiresAt: Date.now() + 60 * 1000,
            attempts: 0
        });
    }


    return {
        success: true,
        message: "A new OTP has been sent to your email."
    };
};
const login = async (email, password) => {
    const existingUser = await User.findOne({ email });

    if (!existingUser) {
        return {
            success: false,
            message: "User Not Found. Please Register to login"
        };
    }

    if (!existingUser.isVerified) {
        return {
            success: false,
            message: "Please verify your email to login"
        };
    }

    const isPassword = await bcrypt.compare(
        password,
        existingUser.password
    );

    if (!isPassword) {
        return {
            success: false,
            message: "Invalid email or password"
        };
    }
    const payload={
            userId: existingUser._id,
            role: existingUser.role
        }
    const token = jwt.sign(
        payload,
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1h"
        }
    );

    return {
        success: true,
        message: "Login successful",
        token
    };
};

export { register, verifyOtp, resendOtp, login };