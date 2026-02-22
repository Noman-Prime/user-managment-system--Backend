import crypto from "crypto"
import bcrypt from "bcrypt"
import sendEmail from "../utils/sendEmail.js";
import User from "./model.js";
import sendToken from "../utils/jwtToken.js";

export const createUser = async(req, res)=>{
    try {
        const {firstName, lastName, email, password} = req.body
        const user = await User.create(req.body)
        if(!user){
            return res.status(400).json({
                success: true,
                message: "Account is not created"
            })
        }
        sendToken(user, 201, res)
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }
};

export const updateUser = async (req, res) =>{
    try {
        const {firstName, lastName, email} = req.body;
        const user = await User.findByIdAndUpdate( req.user._id, req.body,{new: true, runValidators: true})
        if(!user){
            return res.status(400).json({
                success: false,
                message: "Details are not updated"
            })
        }
        sendToken(user, 200, res)
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }
};

export const userProfile = async( req, res) =>{
    try {
        const user = await User.findById(req.user._id).select("-password")
        if(!user){
            return res.status(400).json({
                success: false,
                message: "Plz login first"
            })
        }
        return res.status(200).json({
            success: true,
            message: "user is belog",
            user
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Somthing went wrong"
        })
    }
}

export const getAllUsers = async( req, res) =>{
    try {
        const users = await User.find().select("-password")
        return res.status(200).json({
            success: true,
            message: "user is belog",
            users
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Somthing went wrong"
        })
    }
}

export const deleteUser = async (req, res)=>{
    try {
        const user = await User.findByIdAndDelete(req.user._id);
        if(!user){
            return res.status(400).json({
                success: false,
                message: "Account is not Deleted"
            })
        }
        res.cookie("token", null, {
            expires: new Date(0),
            httpOnly: true,
            secure: false
        })
        return res.status(200).json({
            success: true,
            message: "Your account has been deleted"
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }
}

export const updatePassword = async (req, res) => {
    try {
        const {password, newPassword, confirmNewPassword} = req.body
        const user = await User.findById(req.user._id).select("+password")
        if(!user){
            return res.status(400).json({
                success: false,
                message: "User is not found"
            })
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(400).json({
                success: false,
                message: "Password is wrong"
            })
        }
        if(newPassword !== confirmNewPassword){
            return res.status(400).json({
                success: false,
                message: "NewPassword and ConfirmNewPassword is not same"
            })
        }
        user.password = newPassword;
        await user.save();
        sendToken(user, 200, res)
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Something went wring"
        })
    }
}

export const passwordToken = async(req, res) =>{
    try {
        const {email} = req.body
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success: false,
                message: "Ths user have No Account"
            })
        }
        const resetToken = user.passwordToken()
        await user.save({validateBeforeSave: false});
        const resetUrl = `http://localhost:3000/api/v1/user/password/reset/${resetToken}`
        const message = `You requested a reset password
        Click on the link below
        ${resetUrl}
        if You didn't ignore this email`
        await sendEmail({
            email : user.email,
            subject: "Reset Password request",
            message
        })
        return res.status(200).json({
            success: true,
            message: "Email has been sent to Your email Address"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }
}

export const resetPassword = async(req, res) =>{
    try {
        const{newPassword, confirmNewPassword} = req.body
        const resetPasswordToken = crypto.createHash("sha256").update(req.params.token).digest("hex")
        const user = await User.findOne({
            resetPasswordToken,
            resetTokenExpire: {$gt: Date.now()}
        }).select("+password")
        if(!user){
            return res.status(400).json({
                success: false,
                message: "Something is wrong in the token"
            })
        }
        if(newPassword !== confirmNewPassword){
            return res.status(400).json({
                success: false,
                message: "New password and confirm password must be the same"
            })
        }
        const isMatch = await bcrypt.compare (newPassword, user.password)
        if(isMatch){
            return res.status(400).json({
                success: false,
                message: "Your New Password must be different from your current Password"
            })
        }
        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetTokenExpire = undefined;
        await user.save({validateBeforeSave: false})

        sendToken(user, 200, res)
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }
}

export const userLogin = async(req, res)=>{
    try {
        const {email, password}= req.body
        const user = await User.findOne({email}).select("+password")
        if(!user){
            return res.status(400).json({
                success: false,
                message: "Invalid Crediantionals"
            })
        }
        const isMatch = await bcrypt.compare(password, user.password)
        if(!isMatch){
            return res.status(400).json({
                success: false,
                message: "Invalid Crediantionals"
            })
        }
        sendToken(user, 200, res)
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }
}

export const userLogout = async(req, res)=>{
    try {
        return res.status(200).cookie("token", null, {httpOnly: true, expires: new Date(0)}).json({
            success: true,
            message: "Logout Successfully"
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        })
    }
}