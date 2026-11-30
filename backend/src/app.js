import express from "express";

import authRoutes from "./routes/auth.routes.js"
import endpointRoutes from "./routes/endpoint.routes.js"
import incidentRoutes from "./routes/incidents.routes.js"
import dashboardRoutes from "./routes/dashboard.routes.js"

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Server is created");
});

app.use("/api/auth", authRoutes)
app.use("/api/endpoints", endpointRoutes)
app.use("/api/incidents", incidentRoutes)
app.use("/api/dashboard", dashboardRoutes )

export default app;