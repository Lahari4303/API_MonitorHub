import "dotenv/config";

import app from "./app.js";
import connectDB from "./db/connectDB.js";
import { startMonitoringScheduler } from "./services/scheduler.service.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        startMonitoringScheduler();             // // Start background monitoring scheduler

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.log("Server startup failed:", error.message);
        process.exit(1);                                                // tells Node.js to terminate the application with an error exit code.
    }
};
startServer();