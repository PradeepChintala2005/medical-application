import User from "../models/User.js";
import bcrypt from "bcryptjs";
const getUserProfile = async (userId) => {
    const user = await User.findById(userId).select("-password");

    if (!user) {
        return null;
    }

    return user;
};

const updateUserProfile = async (userId, updateData) => {

    const allowedFields = ["name", "dob", "profileImage"];
    const filteredData = {};

    allowedFields.forEach((field) => {
        if (updateData[field] !== undefined) {
            filteredData[field] = updateData[field];
        }
    });

    if (Object.keys(filteredData).length === 0) {
        throw new Error("No valid profile fields provided");
    }

    const updated = await User.findByIdAndUpdate(
        userId,
        filteredData,
        {
            new: true,
            runValidators: true
        }
    ).select("-password");

    if (!updated) {
        return null;
    }

    return updated;
};

const changePassword = async (userId, currentPassword, newPassword) => {

    const user = await User.findById(userId);

    if (!user) {
        return {
            success: false,
            message: "User not found"
        };
    }

    if (!currentPassword || !newPassword) {
        return {
            success: false,
            message: "Both passwords are required"
        };
    }

    if (newPassword.length < 8) {
        return {
            success: false,
            message: "New password must contain at least 8 characters"
        };
    }

    const isPassword = await bcrypt.compare(
        currentPassword,
        user.password
    );

    if (!isPassword) {
        return {
            success: false,
            message: "Current password is incorrect"
        };
    }

    if (currentPassword === newPassword) {
        return {
            success: false,
            message: "New password must differ from current password"
        };
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = newHashedPassword;

    user.passwordChangedAt = new Date();

    await user.save();

    return {
        success: true,
        message: "Password changed successfully"
    };
};
export {
    getUserProfile,
    updateUserProfile,
    changePassword
};