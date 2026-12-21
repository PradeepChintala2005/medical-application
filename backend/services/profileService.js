import User from "../models/User.js";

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

export { getUserProfile, updateUserProfile };