import express from "express";
import { getNotifications, createNotification, markAsRead } from "../controllers/notificationController.js";
import { protect } from "../middleware/jwtMiddleware.js";

const router = express.Router();

router.get("/", protect, getNotifications);
router.post("/", protect, createNotification);
router.put("/read", protect, markAsRead);

export default router;
