import express from "express"
import { createEndpointController, deleteEndpointController, getAllEndpointsController, getEndpointByIdController, updatedEndpointController } from "../controllers/endpoint.controller.js";
import { getCheckHistoryController } from "../controllers/checkHistory.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";


const router = express.Router()

router.post("/",verifyToken, createEndpointController )
router.get("/", verifyToken, getAllEndpointsController)
router.get("/:id", verifyToken, getEndpointByIdController)
router.put("/:id", verifyToken, updatedEndpointController )
router.delete("/:id", verifyToken, deleteEndpointController)
router.get("/:id/check-results", verifyToken, getCheckHistoryController )


export default router