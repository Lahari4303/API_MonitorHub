import cron from "node-cron";
import { MonitoredEndpoint } from "../models/MonitoredEndpoint.models.js";
import { monitorEndpoint } from "./monitoring.service.js";

// Lock to prevent overlapping monitoring cycles
let isMonitoring = false;
let activeMonitoringRun = null;

export const startMonitoringScheduler = () => {
    const task = cron.schedule("* * * * *", async () => {

        // Skip if the previous cycle is still running
        if (isMonitoring) {
            console.log("Previous monitoring cycle is still running. Skipping...");
            return;
        }

        isMonitoring = true;
        console.log("Monitoring scheduler started");

        activeMonitoringRun = (async () => {
            try {
                const now = new Date();

                const dueEndpoints = await MonitoredEndpoint.find({
                    isActive: true,
                    nextCheckAt: { $lte: now }
                });

                console.log(`Found ${dueEndpoints.length} endpoints to monitor`);

                // Monitor endpoints sequentially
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

            } finally {
                isMonitoring = false;
                activeMonitoringRun = null;
            }
        })();

        await activeMonitoringRun;
    });

    return {
        stop: async () => {
            task.stop();

            if (activeMonitoringRun) {
                await activeMonitoringRun;
            }
        }
    };
};
