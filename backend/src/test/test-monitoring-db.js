import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../db/connectDB.js";
import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";
import { CheckResult } from "../models/checkResults.models.js";
import { monitorEndpoint } from "../services/monitoring.service.js";

const testMonitoring = async () => {
    try {
        // 1. Connect to MongoDB
        await connectDB();

        // 2. Find an existing active endpoint
        const endpoint = await MonitoredEndpoint.findOne({
            isActive: true
        });

        if (!endpoint) {
            console.log("No active endpoint found. Create an endpoint first.");
            return;
        }

        console.log("Testing endpoint:", endpoint.name);
        console.log("Monitoring interval:", endpoint.interval, "minutes");

        // 3. Run the monitoring function
        const result = await monitorEndpoint(endpoint);

        console.log("\nMonitoring result:");
        console.log(result);

        // 4. Verify the updated endpoint
        const updatedEndpoint = await MonitoredEndpoint.findById(endpoint._id);

        console.log("\nUpdated endpoint:");
        console.log({
            currentStatus: updatedEndpoint.currentStatus,
            lastCheckedAt: updatedEndpoint.lastCheckedAt,
            nextCheckAt: updatedEndpoint.nextCheckAt
        });

        // 5. Verify the saved CheckResult
        const latestCheck = await CheckResult.findOne({
            endpointId: endpoint._id
        }).sort({ checkedAt: -1 });

        console.log("\nSaved CheckResult:");
        console.log(latestCheck);

    } catch (error) {
        console.error("Monitoring test failed:", error);
    } finally {
        await mongoose.disconnect();
        console.log("\nMongoDB connection closed.");
    }
};

testMonitoring();