import mongoose from "mongoose"
const emailVerificationSchema=new mongoose.Schema({
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        unique:true,
        required:true,
        ref: "User"
    },
    otpHash:{
        type:String,
        required:true
    },
    expiresAt:{
        type:Date,
        required:true
    },
    attempts:{
        type:Number,
        default:0
    },
},
    {
        timestamps:true,
    }

);
const EmailVerification=mongoose.model("EmailVerification",emailVerificationSchema);

export default EmailVerification;