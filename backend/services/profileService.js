import User from "../models/User.js";

const getUserProfile = async (userId) => {

    const user = await User.findById(userId).select("-password");

    if (!user) {
        return null;
    }

    return user;
};

export default getUserProfile;