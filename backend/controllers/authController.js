import {register,verifyOtp,resendOtp} from '../services/authService.js' 

const registerUser=async(req,res)=>{
    const {name,email,password,dob}=req.body
    try{
        const result=await register(name,email,password,dob)
        res.status(201).json(result)
    }
    catch (error) {
        res.status(error.statusCode || 500).json({
            message: error.message || 'Internal Server Error'
        });
    }
}
const verifyOtpUser=async(req,res)=>{
    const {email,otp}=req.body
    try{
        const result=await verifyOtp(email,otp)
        res.status(200).json(result)
    }
    catch(error){
        res.status(error.statusCode || 500).json({
            message: error.message || 'Internal Server Error'
        });
    }
}
const resendOtpUser=async (req,res)=>{
    const {email}=req.body
    try{
        const resendResult=await resendOtp(email)
        res.status(200).json(resendResult)
    }
    catch(error){
        res.status(error.statusCode || 500).json({
            message: error.message || 'Internal Server Error'
        });
    }
}
export {registerUser,verifyOtpUser,resendOtpUser};