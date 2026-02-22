import express from "express"
import dotenv from "dotenv"
import ConnectDB from "./backend.js";
import userRouter from "./user/routers.js";
import cookieParser from "cookie-parser";
dotenv.config()
const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/v1/user",userRouter);
const port = process.env.port
ConnectDB();
app.listen(port, ()=>{
    console.log(`Sever is running on Port ${port}`)
})
