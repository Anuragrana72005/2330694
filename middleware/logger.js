import { Log } from "../../../logging_middleware/index.js";

export default function requestLogger(req, res, next) {
  const start = Date.now();
  
  res.on("finish", () => {
    const duration = Date.now() - start;
    const ip = req.ip || 
               (req.headers && req.headers["x-forwarded-for"]) || 
               (req.connection && req.connection.remoteAddress) || 
               (req.socket && req.socket.remoteAddress) || 
               "::1";
               
    const level = res.statusCode >= 400 ? "error" : "info";
    const message = `${req.method} ${req.originalUrl || req.url} ${res.statusCode} ${duration}ms IP: ${ip}`;
    
    // Log asynchronously, catching errors so it never blocks responses
    Log("backend", level, "middleware", message).catch(() => {});
  });

  next();
}
