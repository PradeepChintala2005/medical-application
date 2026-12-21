
import {
    getUserProfile,
    updateUserProfile,
    changePassword
} from "../services/profileService.js";

const profileController = async (req, res) => {
    const userId = req.user.userId;

    try {
        const result = await getUserProfile(userId);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

const updateProfileController = async (req, res) => {
    const userId = req.user.userId;
    const updateData = req.body;

    try {
        const result = await updateUserProfile(userId, updateData);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: result
        });

    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

const changePasswordController = async (req, res) => {

    const userId = req.user.userId;
    const { currentPassword, newPassword } = req.body;

    try {
        const result = await changePassword(
            userId,
            currentPassword,
            newPassword
        );

        if (!result.success) {
            const statusCode =
                result.message === "User not found" ? 404 : 400;

            return res.status(statusCode).json(result);
        }

        return res.status(200).json(result);

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal Server Error"
        });
    }
};

export { profileController, updateProfileController, changePasswordController };
