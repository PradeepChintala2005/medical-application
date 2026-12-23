
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
    try {

        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authentication required. Please login."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await User.findById(decoded.userId)
            .select("passwordChangedAt");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found. Please login again."
            });
        }

        if (user.passwordChangedAt && decoded.iat) {
            const changedAtSeconds = Math.floor(
                user.passwordChangedAt.getTime() / 1000
            );

            if (decoded.iat < changedAtSeconds) {
                return res.status(401).json({
                    success: false,
                    message: "Password changed. Please login again."
                });
            }
        }

        req.user = decoded;

        return next();

    } catch (error) {

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token expired. Please login again."
            });
        }

        return res.status(401).json({
            success: false,
            message: "Invalid authentication token."
        });
    }
};

export default authMiddleware;
