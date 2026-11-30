import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../db/connectDB.js";
import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";

const testScheduler = async () => {
    try {
        await connectDB();

        const endpoint = await MonitoredEndpoint.findOne({
            isActive: true
        });

        if (!endpoint) {
            console.log("No active endpoint found");
            return;
        }

        // Set nextCheckAt to a past time to make this endpoint due
        endpoint.nextCheckAt = new Date(Date.now() - 60000);
        await endpoint.save();

        console.log(`Endpoint "${endpoint.name}" is now due for monitoring`);
    } catch (error) {
        console.error(error);
    } finally {
        await mongoose.disconnect();
    }
};

testScheduler();