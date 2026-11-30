import express from "express";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { retrieveIncidentsController } from "../controllers/incidents.controller.js";

const router = express.Router()

router.get("/", verifyToken, retrieveIncidentsController)

export default router