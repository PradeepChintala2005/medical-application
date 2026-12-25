
import mongoose from "mongoose";

const passwordResetSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            unique: true,
            required: true,
            ref: "User"
        },

        otpHash: {
            type: String,
            required: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        attempts: {
            type: Number,
            default: 0
        },

        verified: {
            type: Boolean,
            default: false
        },
        resetTokenHash: {
    type: String,
    default: null
    },
    resetTokenExpiresAt: {
    type: Date,
    default: null
    },
    resetTokenUsed: {
    type: Boolean,
    default: false
    }
},
    { timestamps: true }
);

const PasswordReset = mongoose.model(
    "PasswordReset",
    passwordResetSchema
);

export default PasswordReset;
