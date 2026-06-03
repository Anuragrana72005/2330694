import axios from "axios";

// Allowed values — DO NOT CHANGE
const VALID_STACKS = ["backend", "frontend"];

const VALID_LEVELS = ["debug", "info", "warn", "error", "fatal"];

const BACKEND_PACKAGES = [
  "cache", "controller", "cron_job", "db",
  "domain", "handler", "repository", "route", "service"
];

const FRONTEND_PACKAGES = [
  "api", "component", "hook", "page", "state", "style"
];

const SHARED_PACKAGES = [
  "auth", "config", "middleware", "utils"
];

const ALL_PACKAGES = [
  ...BACKEND_PACKAGES, 
  ...FRONTEND_PACKAGES, 
  ...SHARED_PACKAGES
];

// 🔴 CHANGE: update these on test day
const TEST_SERVER_URL = 
  "http://4.224.186.213/evaluation-service/logs";

let ACCESS_TOKEN = (typeof process !== "undefined" && process.env ? process.env.ACCESS_TOKEN : "") || "";
let tokenRefreshHandler = null;

// Call this once at startup with your token
function setToken(token) {
  ACCESS_TOKEN = token;
}

// Register a token refresh callback (for auto-refresh on 401)
function onTokenExpired(callback) {
  tokenRefreshHandler = callback;
}

// Main Log function — exactly as test requires
// Log(stack, level, package, message)
async function Log(stack, level, pkg, message) {
  // Validate all inputs
  if (!VALID_STACKS.includes(stack)) {
    console.error(`❌ Invalid stack: ${stack}`);
    return null;
  }
  if (!VALID_LEVELS.includes(level)) {
    console.error(`❌ Invalid level: ${level}`);
    return null;
  }
  if (!ALL_PACKAGES.includes(pkg)) {
    console.error(`❌ Invalid package: ${pkg}`);
    return null;
  }
  if (!message || typeof message !== "string") {
    console.error(`❌ Invalid message`);
    return null;
  }

  // Log to console first (always)
  const colors = {
    debug: "\x1b[36m",  // cyan
    info:  "\x1b[32m",  // green
    warn:  "\x1b[33m",  // yellow
    error: "\x1b[31m",  // red
    fatal: "\x1b[35m"   // magenta
  };
  const reset = "\x1b[0m";
  const color = colors[level] || reset;
  console.log(
    `${color}[${level.toUpperCase()}]${reset}` +
    ` [${stack}/${pkg}] ${message}`
  );

  // Skip sending if token is still empty
  if (!ACCESS_TOKEN || ACCESS_TOKEN.trim() === "") {
    console.warn("⚠️ Log skipped: ACCESS_TOKEN not set yet");
    return null;
  }

  // Helper to send log
  const sendRequest = async (token) => {
    return await axios.post(
      TEST_SERVER_URL,
      { stack, level, package: pkg, message },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      }
    );
  };

  // Send to test server
  try {
    const response = await sendRequest(ACCESS_TOKEN);
    return response.data; // { logID, message }
  } catch (error) {
    // Check if token has expired (401 Unauthorized) and handler exists
    if (error.response && error.response.status === 401 && tokenRefreshHandler) {
      console.log("🔄 Log token expired (401). Attempting to auto-refresh...");
      try {
        const newToken = await tokenRefreshHandler();
        if (newToken) {
          setToken(newToken);
          // Retry request with fresh token
          const retryResponse = await sendRequest(newToken);
          return retryResponse.data;
        }
      } catch (refreshError) {
        console.error("❌ Log token auto-refresh failed:", refreshError.message);
      }
    }
    
    // Don't crash app if logging fails
    console.error("⚠️ Log API failed:", 
      error.response?.data || error.message);
    return null;
  }
}

export { Log, setToken, onTokenExpired };
