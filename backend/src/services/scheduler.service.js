import cron from "node-cron";
import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";
import { monitorEndpoint } from "./monitoring.service.js";

// Lock to prevent overlapping monitoring cycles
let isMonitoring = false;

export const startMonitoringScheduler = () => {

    // Execute the scheduler every minute
    cron.schedule("* * * * *", async () => {

        // Skip this execution if the previous cycle is still running
        if (isMonitoring) {                                                                         // If isMonitoring is true, skip this execution.
            console.log("Previous monitoring cycle is still running. Skipping...");
            return;
        }

        // Acquire the lock
        isMonitoring = true;                                                                    // Otherwise, set it to true and start monitoring.
        console.log("Monitoring scheduler started");
        

        try {
            const now = new Date();

            // Find all active endpoints whose next check time is due
            const dueEndpoints = await MonitoredEndpoint.find({
                isActive: true,
                nextCheckAt: { $lte: now }
            });

            console.log(`Found ${dueEndpoints.length} endpoints to monitor`);

            // Monitor each due endpoint sequentially
            for (const endpoint of dueEndpoints) {
                try {
                    await monitorEndpoint(endpoint);

                    console.log(`Monitoring completed: ${endpoint.name}`);

                } catch (error) {
                    console.error(
                        `Monitoring failed for ${endpoint.name}:`,
                        error.message
                    );
                }
            }

        } catch (error) {
            console.error("Scheduler error:", error.message);

        } finally {                                                                         // Once monitoring finishes, set it back to false.
            // Always release the lock, even if an error occurs
            isMonitoring = false;
        }
    });
};


// It will monitor whenever it is false