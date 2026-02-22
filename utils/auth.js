import User from "../user/model.js"
import jwt from "jsonwebtoken"
export const isAuthenticated = async (req, res, next) => {
    try {
        const { token } = req.cookies
        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Plz Login First"
            })
        }
        const decodeData = jwt.verify(token, process.env.JWT_SECRET)
        req.user = await User.findById(decodeData.id)
        next()
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Soething went wrong"
        })
    }
}

export const isAdmin = (...roles) =>{
    return(req, res, next)=>{
        if(!roles.includes(req.user.role)){
            return res.status(400).json({
                success: false,
                message: "You are not allowed to this role"
            })
        }
        next()
    }
} 

