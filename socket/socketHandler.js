import { Log } from "../../../logging_middleware/index.js";

export function initSocket(ioInstance) {
  ioInstance.on("connection", (socket) => {
    // Log connection
    Log("backend", "info", "service", "Socket client connected: " + socket.id).catch(() => {});

    // Client sends their studentId to join room
    socket.on("join", (studentId) => {
      if (studentId) {
        socket.join(studentId.toString());
        // Log room join
        Log("backend", "info", "service", "Student " + studentId + " joined socket room").catch(() => {});
      }
    });

    socket.on("disconnect", () => {
      // Log disconnect
      Log("backend", "debug", "service", "Socket client disconnected: " + socket.id).catch(() => {});
    });
  });
}

// Export io instance so controllers can use it
export let io;

export function setIO(ioInstance) {
  io = ioInstance;
}
