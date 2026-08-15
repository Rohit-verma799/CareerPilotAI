import mongoose from "mongoose";

const dbConnect = async() =>{
    try{
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log("DataBase is connected")
    }catch(e){
        console.log("Error:", e.message)
    }
}

export default dbConnect