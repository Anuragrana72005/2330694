import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import fs from "fs";
import path from "path";
import connectDB from "./config/db.js";
import routes from "./routes/notificationRoutes.js";
import logger from "./middleware/logger.js";
import { initSocket, setIO } from "./socket/socketHandler.js";
import { Log, setToken, onTokenExpired } from "../../logging_middleware/index.js";

import { fileURLToPath } from "url";
import { dirname } from "path";
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: `${__dirname}/../.env` });

if (process.env.ACCESS_TOKEN) {
  setToken(process.env.ACCESS_TOKEN);
}

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST", "PATCH", "DELETE"]
  }
});

setIO(io);
initSocket(io);

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json());
app.use(logger); // Custom request logging middleware
app.use(routes);

// Health check
app.get("/health", (req, res) => {
  res.json({ 
    status: "ok", 
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Helper to write back to .env file
function updateEnv(key, value) {
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    let content = "";
    if (fs.existsSync(envPath)) {
      content = fs.readFileSync(envPath, "utf8");
    }

    const lines = content.split(/\r?\n/);
    let found = false;
    const newLines = lines.map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith(`${key}=`)) {
        found = true;
        return `${key}=${value}`;
      }
      return line;
    });

    if (!found) {
      newLines.push(`${key}=${value}`);
    }

    fs.writeFileSync(envPath, newLines.join("\n"), "utf8");
    process.env[key] = value;
  } catch (err) {
    console.error(`⚠️ Failed to update .env key ${key}:`, err.message);
  }
}

// Perform Registration and Authentication with evaluation server
async function performRegistrationAndAuth() {
  const testServerUrl = process.env.TEST_SERVER_URL || "http://4.224.186.213";
  const email = process.env.EMAIL || "test@example.com";
  const name = process.env.NAME || "Test Student";
  const mobileNo = process.env.MOBILE_NO || "1234567890";
  const githubUsername = process.env.GITHUB_USERNAME || "testgithub";
  const rollNo = process.env.ROLL_NO || "TESTROLL001";
  const accessCode = process.env.ACCESS_CODE || "accessCode";

  // 1. Registration
  if (!process.env.CLIENT_ID) {
    console.log("⚙️ Registering client with evaluation server...");
    try {
      const regResponse = await axios.post(`${testServerUrl}/evaluation-service/register`, {
        email,
        name,
        mobileNo,
        githubUsername,
        rollNo,
        accessCode
      });

      const clientID = regResponse.data.clientID || regResponse.data.clientId || regResponse.data.client_id;
      const clientSecret = regResponse.data.clientSecret || regResponse.data.client_secret;

      if (!clientID || !clientSecret) {
        throw new Error("Registration response missing clientID or clientSecret");
      }

      updateEnv("CLIENT_ID", clientID);
      updateEnv("CLIENT_SECRET", clientSecret);
      console.log("✅ Client registered successfully:", clientID);
    } catch (err) {
      console.error("❌ Registration failed:", err.response?.data || err.message);
      throw err;
    }
  }

  // 2. Authentication
  console.log("⚙️ Authenticating with evaluation server...");
  try {
    const authResponse = await axios.post(`${testServerUrl}/evaluation-service/auth`, {
      email,
      name,
      rollNo,
      accessCode,
      clientID: process.env.CLIENT_ID,
      clientSecret: process.env.CLIENT_SECRET
    });

    const accessToken = authResponse.data.accessToken || authResponse.data.access_token || authResponse.data.token;
    if (!accessToken) {
      throw new Error("Authentication response missing token");
    }

    updateEnv("ACCESS_TOKEN", accessToken);
    setToken(accessToken);
    console.log("✅ Authenticated successfully with evaluation server");
    return accessToken;
  } catch (err) {
    console.error("❌ Authentication failed:", err.response?.data || err.message);
    throw err;
  }
}

async function start() {
  // 1. Perform registration and auth
  try {
    await performRegistrationAndAuth();
    
    // Set token refresh handler
    onTokenExpired(async () => {
      console.log("🔄 Refreshing credentials...");
      return await performRegistrationAndAuth();
    });

    await Log("backend", "info", "config", "Server authenticated and ready");
  } catch (err) {
    console.error("⚠️ Startup auth sequence failed. Continuing boot...", err.message);
  }

  // 2. Connect to Database
  try {
    await connectDB();
    await Log("backend", "info", "config", "MongoDB connected successfully");
  } catch (err) {
    await Log("backend", "fatal", "db", "MongoDB connection failed: " + err.message);
    process.exit(1);
  }

  // 3. Start Listener
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, async () => {
    await Log("backend", "info", "config", "Server starting on port " + PORT);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`🚀 Server: http://localhost:${PORT}`);
    console.log(`🔌 Socket.io ready`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━");
  });
}

start();
