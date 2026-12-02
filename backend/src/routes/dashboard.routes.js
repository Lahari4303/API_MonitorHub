import express from "express"
import { verifyToken } from "../middlewares/auth.middleware.js"
import { getDashboardOverviewController, getPerformanceMetrixController, getResponseTimeHistoryController , getRecentActivityController , getHistoricalPerformanceController} from "../controllers/dashboard.controller.js"

const router = express.Router()

router.get("/", verifyToken, getDashboardOverviewController)
router.get("/metrix" , verifyToken , getPerformanceMetrixController)
router.get("/response-time-history" ,verifyToken, getResponseTimeHistoryController)
router.get("/recent-activity", verifyToken, getRecentActivityController)
router.get("/historical-performance", verifyToken , getHistoricalPerformanceController)

export default router