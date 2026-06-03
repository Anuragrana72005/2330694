import express from "express";
import { 
  register, 
  login, 
  getNotifications, 
  getUnread, 
  createNotification, 
  markRead, 
  markAllRead, 
  deleteNotification, 
  notifyAll 
} from "../controllers/notificationController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Authentication
router.post("/api/auth/register", register);
router.post("/api/auth/login", login);

// Notifications (Protected)
router.get("/api/notifications/:studentId", protect, getNotifications);
router.get("/api/notifications/:studentId/unread", protect, getUnread);
router.post("/api/notifications", protect, createNotification);
router.patch("/api/notifications/:notificationId/read", protect, markRead);
router.patch("/api/notifications/:studentId/read-all", protect, markAllRead);
router.delete("/api/notifications/:notificationId", protect, deleteNotification);
router.post("/api/notifications/notify-all", protect, notifyAll);

export default router;
