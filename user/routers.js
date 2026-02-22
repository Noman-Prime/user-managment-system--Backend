import {isAdmin, isAuthenticated} from "../utils/auth.js";
import { createUser, deleteUser, getAllUsers, passwordToken, resetPassword, updatePassword, updateUser, userLogin, userLogout, userProfile } from "./controller.js"
import Express from "express"
const userRouter = Express.Router()
userRouter.post("/create", createUser);
userRouter.put("/update", isAuthenticated, updateUser);
userRouter.delete("/delete", isAuthenticated, deleteUser);
userRouter.put("/password/update", isAuthenticated, updatePassword);
userRouter.post("/password/reset",passwordToken);
userRouter.put("/password/reset/:token",resetPassword);   // address of this router will be sent to the user by email
userRouter.post("/login", userLogin);
userRouter.post("/logout",isAuthenticated , userLogout);
userRouter.post("/profile",isAuthenticated ,userProfile);
userRouter.post("/get/all", isAdmin, getAllUsers);

export default userRouter;

//APIS
//    http://localhost:3000/api/v1/user/create okay
//    http://localhost:3000/api/v1/user/update okay
//    http://localhost:3000/api/v1/user/delete
//    http://localhost:3000/api/v1/user/password/update okay
//    http://localhost:3000/api/v1/user/password/reset/:token  okay
//    http://localhost:3000/api/v1/user/password/reset okay   ---> send only emsil in body for getting token

//    http://localhost:3000/api/v1/user/login okay
//    http://localhost:3000/api/v1/user/logout okay

//    http://localhost:3000/api/v1/user/profile
//    http://localhost:3000/api/v1/user/get/all