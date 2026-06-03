import axios from "axios";
import { Log, setToken } from "logging_middleware/index.js";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000"
});

// Load token immediately if already saved from previous session
const savedToken = localStorage.getItem("auth_token");
if (savedToken) {
  setToken(savedToken);
}

// Request interceptor to attach JWT token and sync with logging middleware
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      setToken(token); // Automatically synchronize token with log middleware
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 Unauthorized
API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("student_user");
      if (!window.location.pathname.includes("/login")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export const loginStudent = async (email, password) => {
  try {
    await Log("frontend", "info", "api", "Login API called for: " + email);
    const res = await API.post("/api/auth/login", { email, password });
    if (res.data && res.data.token) {
      setToken(res.data.token);
    }
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export const registerStudent = async (name, email, password) => {
  try {
    const res = await API.post("/api/auth/register", { name, email, password });
    if (res.data && res.data.token) {
      setToken(res.data.token);
    }
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export const getNotifications = async (studentId) => {
  try {
    await Log("frontend", "info", "api", "Fetching notifications for student: " + studentId);
    const res = await API.get(`/api/notifications/${studentId}`);
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export const getUnread = async (studentId) => {
  try {
    const res = await API.get(`/api/notifications/${studentId}/unread`);
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export const createNotification = async (studentId, type, message) => {
  try {
    const res = await API.post("/api/notifications", { studentId, type, message });
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export const markRead = async (notificationId) => {
  try {
    const res = await API.patch(`/api/notifications/${notificationId}/read`);
    await Log("frontend", "info", "api", "Notification marked as read: " + notificationId);
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export const markAllRead = async (studentId) => {
  try {
    const res = await API.patch(`/api/notifications/${studentId}/read-all`);
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export const deleteNotification = async (notificationId) => {
  try {
    const res = await API.delete(`/api/notifications/${notificationId}`);
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export const notifyAll = async (message, type) => {
  try {
    const res = await API.post("/api/notifications/notify-all", { message, type });
    return res.data;
  } catch (error) {
    await Log("frontend", "error", "api", "API call failed: " + error.message);
    throw error;
  }
};

export default API;
