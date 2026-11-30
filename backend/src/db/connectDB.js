import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import mongoose from "mongoose";

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);

        console.log("MongoDB connection is successful");
        console.log("Database:", mongoose.connection.name);

    } catch (error) {
        console.log("MongoDB connection failed");
        console.log(error);
        process.exit(1);
    }
};

export default connectDB;