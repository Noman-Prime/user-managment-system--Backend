import mongoose from "mongoose";
const ConnectDB = async () =>{
    try {
        await mongoose.connect(process.env.DB)
        console.log("Database is conntected")
    } catch (error) {
        console.log(`data baase is not connected and error is: ${error}`);
    }
}
export default ConnectDB