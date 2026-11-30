import express from "express"
import { verifyToken } from "../middlewares/auth.middleware.js"
import { getDashboardOverviewController, getPerformanceMetrixController } from "../controllers/dashboard.controller.js"

const router = express.Router()

router.get("/", verifyToken, getDashboardOverviewController)
router.get("/metrix" , verifyToken , getPerformanceMetrixController)

export default router