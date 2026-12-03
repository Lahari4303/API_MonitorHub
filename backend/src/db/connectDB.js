import dns from "node:dns";
import mongoose from "mongoose";

if (process.env.USE_GOOGLE_DNS === "true") {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const connectDB = async () => {
    if (!process.env.MONGO_URL) {
        throw new Error("MONGO_URL is not configured");
    }

    await mongoose.connect(process.env.MONGO_URL);

    console.log("MongoDB connection is successful");
    console.log("Database:", mongoose.connection.name);
};

export default connectDB;