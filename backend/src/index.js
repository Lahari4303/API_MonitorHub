
import "dotenv/config";
import mongoose from "mongoose";

import app from "./app.js";
import connectDB from "./db/connectDB.js";
import { startMonitoringScheduler } from "./services/scheduler.service.js";

const PORT = process.env.PORT || 5000;

let server;
let scheduler;
let isShuttingDown = false;

const startServer = async () => {
    try {
        await connectDB();

        // Start background monitoring
        scheduler = startMonitoringScheduler();

        // Start HTTP server
        server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

const gracefulShutdown = async (signal) => {
    if (isShuttingDown) return;

    isShuttingDown = true;
    console.log(`${signal} received. Starting graceful shutdown...`);

    try {
        // 1. Stop future monitoring cycles and wait for the active cycle
        if (scheduler) {
            await scheduler.stop();
            console.log("Monitoring scheduler stopped");
        }

        // 2. Stop accepting new HTTP requests and wait for existing requests
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) reject(error);
                    else resolve();
                });
            });

            console.log("HTTP server closed");
        }

        // 3. Close MongoDB connection
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
            console.log("MongoDB connection closed");
        }

        console.log("Graceful shutdown completed");

    } catch (error) {
        console.error("Error during graceful shutdown:", error.message);
        process.exitCode = 1;
    }
};

// Handle termination signals
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

startServer();
