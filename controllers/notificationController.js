import { Log } from "../../../logging_middleware/index.js";

import Student from "../models/Student.js";
import Notification from "../models/Notification.js";
import { generateToken } from "../middleware/auth.js";
import { 
  getCache, 
  setCache, 
  deleteCache, 
  setCounter, 
  incrementCounter, 
  decrementCounter
} from "../config/redis.js";
import { io } from "../socket/socketHandler.js";

// Helper to format date to "YYYY-MM-DD HH:mm:ss"
function formatDate(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const seconds = String(d.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * Register Student
 * POST /api/auth/register
 */
export async function register(req, res) {
  const { name, email, password } = req.body;
  
  if (!name || !email || !password) {
    await Log("backend", "error", "auth", "Registration failed: Missing required fields");
    return res.status(400).json({ error: "Please enter all fields" });
  }

  try {
    await Log("backend", "info", "auth", "New student registration: " + email);
    
    const studentExists = await Student.findOne({ email });
    if (studentExists) {
      throw new Error("Student already exists");
    }

    const student = await Student.create({ name, email, password });
    const token = generateToken(student._id);

    return res.status(201).json({
      success: true,
      token,
      student: {
        id: student._id.toString(),
        name: student.name,
        email: student.email
      }
    });
  } catch (error) {
    await Log("backend", "error", "auth", "Registration failed: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Login Student
 * POST /api/auth/login
 */
export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    await Log("backend", "warn", "auth", "Failed login attempt for: " + (email || "unknown"));
    return res.status(400).json({ error: "Please enter all fields" });
  }

  try {
    await Log("backend", "info", "auth", "Login attempt for: " + email);

    const student = await Student.findOne({ email }).select("+password");
    if (!student || !(await student.comparePassword(password))) {
      await Log("backend", "warn", "auth", "Failed login attempt for: " + email);
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = generateToken(student._id);
    await Log("backend", "info", "auth", "Login successful for: " + email);

    return res.status(200).json({
      success: true,
      token,
      student: {
        id: student._id.toString(),
        name: student.name,
        email: student.email
      }
    });
  } catch (error) {
    await Log("backend", "error", "auth", "Login failed: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Get all notifications
 * GET /api/notifications/:studentId
 */
export async function getNotifications(req, res) {
  const { studentId } = req.params;

  try {
    await Log("backend", "info", "route", "GET /notifications called for student: " + studentId);

    // Check L1 Cache
    const cacheKey = `student:notifications:list:${studentId}`;
    const cachedList = getCache(cacheKey);
    if (cachedList) {
      await Log("backend", "debug", "repository", "Fetched " + cachedList.length + " notifications from DB (L1 Cache)");
      return res.status(200).json({ notifications: cachedList });
    }

    // Check if student exists
    const student = await Student.findById(studentId);
    if (!student) {
      throw new Error("Student not found");
    }

    // Fetch from DB
    const notifications = await Notification.find({ studentId }).sort({ createdAt: -1 });
    const formattedNotifications = notifications.map(n => n.toJSON());

    // Set L1 Cache
    setCache(cacheKey, formattedNotifications);

    // Update L2 Unread Counter Cache
    const unreadCount = notifications.filter(n => !n.isRead).length;
    setCounter(`student:unread:count:${studentId}`, unreadCount);

    await Log("backend", "debug", "repository", "Fetched " + formattedNotifications.length + " notifications from DB");

    return res.status(200).json({ notifications: formattedNotifications });
  } catch (error) {
    await Log("backend", "error", "handler", "Failed to fetch notifications: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Get unread notifications
 * GET /api/notifications/:studentId/unread
 */
export async function getUnread(req, res) {
  const { studentId } = req.params;

  try {
    await Log("backend", "info", "route", "GET /notifications called for student: " + studentId + " (unread)");

    const student = await Student.findById(studentId);
    if (!student) {
      throw new Error("Student not found");
    }

    // Fetch unread from DB
    const notifications = await Notification.find({ studentId, isRead: false }).sort({ createdAt: -1 });
    const formattedNotifications = notifications.map(n => n.toJSON());

    // Sync L2 Counter Cache
    setCounter(`student:unread:count:${studentId}`, formattedNotifications.length);

    await Log("backend", "debug", "repository", "Fetched " + formattedNotifications.length + " notifications from DB (unread)");

    return res.status(200).json({ notifications: formattedNotifications });
  } catch (error) {
    await Log("backend", "error", "handler", "Failed to fetch notifications: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Create notification
 * POST /api/notifications
 */
export async function createNotification(req, res) {
  const { studentId, type, message } = req.body;

  if (!studentId || !type || !message) {
    await Log("backend", "error", "handler", "Create notification failed: Missing required fields");
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (!["Event", "Result", "Placement"].includes(type)) {
    await Log("backend", "error", "handler", "Create notification failed: Invalid notification type");
    return res.status(400).json({ error: "Invalid notification type" });
  }

  try {
    await Log("backend", "info", "route", "POST /notifications called");
    await Log("backend", "info", "controller", "Creating notification type: " + type + " for student: " + studentId);

    const student = await Student.findById(studentId);
    if (!student) {
      throw new Error("Student not found");
    }

    const notification = await Notification.create({
      studentId,
      type,
      message
    });

    const formatted = notification.toJSON();

    // 1. Invalidate L1 Cache
    deleteCache(`student:notifications:list:${studentId}`);

    // 2. Increment L2 Counter Cache
    incrementCounter(`student:unread:count:${studentId}`);

    // 3. Emit via Socket.io
    if (io) {
      io.to(studentId.toString()).emit("new_notification", formatted);
      await Log("backend", "info", "service", "Socket emit to room: " + studentId);
    }

    return res.status(201).json({
      success: true,
      notification: formatted
    });
  } catch (error) {
    await Log("backend", "error", "handler", "Create notification failed: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Mark notification as read
 * PATCH /api/notifications/:notificationId/read
 */
export async function markRead(req, res) {
  const { notificationId } = req.params;

  try {
    await Log("backend", "info", "route", "PATCH /notifications/" + notificationId + "/read called");

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    if (notification.isRead) {
      await Log("backend", "debug", "repository", "Notification " + notificationId + " marked as read");
      return res.status(200).json({ 
        success: true, 
        updated: notification.toJSON() 
      });
    }

    notification.isRead = true;
    await notification.save();

    const formatted = notification.toJSON();
    const studentId = notification.studentId.toString();

    // 1. Invalidate L1 Cache
    deleteCache(`student:notifications:list:${studentId}`);

    // 2. Decrement L2 Counter Cache
    decrementCounter(`student:unread:count:${studentId}`);

    await Log("backend", "debug", "repository", "Notification " + notificationId + " marked as read");

    return res.status(200).json({
      success: true,
      updated: formatted
    });
  } catch (error) {
    await Log("backend", "error", "handler", "Mark read failed: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Mark all notifications as read for student
 * PATCH /api/notifications/:studentId/read-all
 */
export async function markAllRead(req, res) {
  const { studentId } = req.params;

  try {
    await Log("backend", "info", "controller", "Mark all read for student: " + studentId);

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const result = await Notification.updateMany(
      { studentId, isRead: false },
      { $set: { isRead: true } }
    );

    // 1. Invalidate L1 Cache
    deleteCache(`student:notifications:list:${studentId}`);

    // 2. Reset L2 Counter Cache
    setCounter(`student:unread:count:${studentId}`, 0);

    await Log("backend", "info", "repository", "Updated " + result.modifiedCount + " notifications to read");

    return res.status(200).json({
      success: true,
      updatedCount: result.modifiedCount
    });
  } catch (error) {
    await Log("backend", "error", "handler", "Mark all read failed: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Delete notification
 * DELETE /api/notifications/:notificationId
 */
export async function deleteNotification(req, res) {
  const { notificationId } = req.params;

  try {
    await Log("backend", "warn", "controller", "Deleting notification: " + notificationId);

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ error: "Notification not found" });
    }

    const studentId = notification.studentId.toString();
    const wasUnread = !notification.isRead;

    await Notification.findByIdAndDelete(notificationId);

    // 1. Invalidate L1 Cache
    deleteCache(`student:notifications:list:${studentId}`);

    // 2. Decrement L2 Counter Cache if it was unread
    if (wasUnread) {
      decrementCounter(`student:unread:count:${studentId}`);
    }

    await Log("backend", "info", "repository", "Notification " + notificationId + " deleted");

    return res.status(200).json({ success: true });
  } catch (error) {
    await Log("backend", "error", "handler", "Delete notification failed: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}

/**
 * Distribute notification to all students
 * POST /api/notifications/notify-all
 */
export async function notifyAll(req, res) {
  const { message, type } = req.body;

  if (!message || !type) {
    await Log("backend", "error", "handler", "Notify all failed: Missing message or type");
    return res.status(400).json({ error: "Missing message or type" });
  }

  if (!["Event", "Result", "Placement"].includes(type)) {
    await Log("backend", "error", "handler", "Notify all failed: Invalid notification type");
    return res.status(400).json({ error: "Invalid notification type" });
  }

  try {
    await Log("backend", "info", "service", "Notify all triggered, fetching all students");

    const students = await Student.find({}, "_id");
    const studentIds = students.map(s => s._id);

    if (studentIds.length === 0) {
      await Log("backend", "info", "service", "Bulk insert complete, sent to 0 students");
      return res.status(200).json({ success: true, sentCount: 0 });
    }

    // Bulk creation in DB
    const bulkInsertData = studentIds.map(id => ({
      studentId: id,
      type,
      message,
      isRead: false
    }));

    await Notification.insertMany(bulkInsertData);

    const timestampStr = formatDate(new Date());

    studentIds.forEach(id => {
      const studentIdStr = id.toString();

      // 1. Invalidate L1 Cache
      deleteCache(`student:notifications:list:${studentIdStr}`);

      // 2. Increment L2 Counter Cache
      incrementCounter(`student:unread:count:${studentIdStr}`);

      // 3. Emit via Socket.io
      if (io) {
        io.to(studentIdStr).emit("new_notification", {
          ID: "bulk_notification_placeholder",
          Type: type,
          Message: message,
          Timestamp: timestampStr,
          isRead: false
        });
      }
    });

    await Log("backend", "info", "service", "Bulk insert complete, sent to " + studentIds.length + " students");

    return res.status(200).json({
      success: true,
      sentCount: studentIds.length
    });
  } catch (error) {
    await Log("backend", "error", "handler", "Notify all failed: " + error.message);
    return res.status(500).json({ error: error.message });
  }
}
