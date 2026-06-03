import { io } from "socket.io-client";
import { Log } from "logging_middleware/index.js";

let socket = null;

export function connectSocket(studentId) {
  if (!socket) {
    Log("frontend", "info", "api", "Socket connecting for student: " + studentId).catch(() => {});
    
    socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000");
    
    socket.on("connect", () => {
      socket.emit("join", studentId);
      Log("frontend", "info", "api", "Socket connected, joined room: " + studentId).catch(() => {});
    });

    socket.on("new_notification", () => {
      Log("frontend", "debug", "api", "New notification received via socket").catch(() => {});
    });

    socket.on("connect_error", () => {
      Log("frontend", "error", "api", "Socket connection failed").catch(() => {});
    });
  }
  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
