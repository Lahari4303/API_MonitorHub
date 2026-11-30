import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../db/connectDB.js";
import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";
import { User } from "../models/user.models.js";
import { getCheckHistory } from "../services/checkHistory.service.js";

const testCheckHistory = async () => {
    try {
        await connectDB();

        // Find an existing endpoint
        const endpoint = await MonitoredEndpoint.findOne();

        if (!endpoint) {
            console.log("No endpoint found. Create an endpoint first.");
            return;
        }

        // Find a different user who does not own this endpoint
        const anotherUser = await User.findOne({
            _id: { $ne: endpoint.userId }
        });

        if (!anotherUser) {
            console.log("No second user found. Register another user first.");
            return;
        }

        // Try accessing the endpoint using another user's ID
        const history = await getCheckHistory(
            endpoint._id,
            anotherUser._id
        );

        console.log("Check history:", history);

    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

testCheckHistory();