import express from "express"
import { register,login, updateProfile } from "../controllers/auth.controller.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { authLimiter } from "../middlewares/rateLimiter.middleware.js";

const router = express.Router()

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.put("/profile", verifyToken, updateProfile);

export default router
