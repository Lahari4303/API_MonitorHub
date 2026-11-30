import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../db/connectDB.js";
import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";
import { Incident } from "../models/incidents.models.js";
import { monitorEndpoint } from "../services/monitoring.service.js";

const testIncident = async () => {
    let endpoint;
    let originalUrl;

    try {
        await connectDB();

        endpoint = await MonitoredEndpoint.findOne({ isActive: true });

        if (!endpoint) {
            console.log("No active endpoint found");
            return;
        }

        originalUrl = endpoint.url;

       

        // Simulate downtime
        endpoint.url = "https://example.com";
        await endpoint.save();

        // Run monitoring
        const result = await monitorEndpoint(endpoint);
        console.log("Monitoring result:", result);

        // Verify incident creation
        const incident = await Incident.findOne({
    endpointId: endpoint._id
}).sort({ startedAt: -1 });

console.log("Latest incident:", incident);

        console.log("OPEN incident:", incident);

    } catch (error) {
        console.error(error);
    } finally {
        if (endpoint && originalUrl) {
            endpoint.url = originalUrl;
            await endpoint.save();
        }

        await mongoose.disconnect();
    }
};

testIncident();