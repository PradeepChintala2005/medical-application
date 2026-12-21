import getUserProfile from "../services/profileService.js";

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

export default profileController;