import express from "express";
import cors from "cors"
import helmet from "helmet"

import authRoutes from "./routes/auth.routes.js"
import endpointRoutes from "./routes/endpoint.routes.js"
import incidentRoutes from "./routes/incidents.routes.js"
import dashboardRoutes from "./routes/dashboard.routes.js"

const app = express();
app.use(helmet());                                          // lightweight security middleware for Node.js web frameworks

app.use(express.json({ limit: "10kb" }));                 //  Body parsing
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// app.use(                                                        //  CORS configuration
//   cors({
//     origin: "http://localhost:5173",
//     methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
//     allowedHeaders: ["Content-Type", "Authorization"],
//   })
// );

const allowedOrigins = [                                          // CORS Configuration
  process.env.CLIENT_URL,
  "http://localhost:5173",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.get("/", (req, res) => {
    res.send("Server is created");
});

app.use("/api/auth", authRoutes)
app.use("/api/endpoints", endpointRoutes)
app.use("/api/incidents", incidentRoutes)
app.use("/api/dashboard", dashboardRoutes )

export default app;