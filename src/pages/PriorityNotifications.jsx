import React, { useState, useEffect } from "react";
import { Box, Typography, Alert } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { 
  getNotifications, 
  markRead, 
  deleteNotification as apiDeleteNotification 
} from "../services/api";
import { connectSocket, disconnectSocket } from "../services/socket";
import FilterBar from "../components/FilterBar";
import TopNSelector from "../components/TopNSelector";
import NotificationList from "../components/NotificationList";
import { Log } from "logging_middleware/index.js";

export default function PriorityNotifications() {
  const { student } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [topN, setTopN] = useState(10);

  const fetchNotifications = async () => {
    if (!student?.id) return;
    try {
      setLoading(true);
      const data = await getNotifications(student.id);
      setNotifications(data.notifications || []);
      setError("");
    } catch (err) {
      setError("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  // Log on mount
  useEffect(() => {
    Log("frontend", "info", "page", "PriorityNotifications mounted, topN: " + topN).catch(() => {});
  }, []);

  // Fetch & Connect Socket
  useEffect(() => {
    if (student?.id) {
      fetchNotifications();
      
      const socket = connectSocket(student.id);
      
      socket.on("new_notification", (newNotif) => {
        setNotifications((prev) => [newNotif, ...prev]);
      });

      return () => {
        disconnectSocket();
      };
    }
  }, [student]);

  // Handle Mark Read
  const handleMarkRead = async (notificationId) => {
    try {
      const data = await markRead(notificationId);
      if (data.success && data.updated) {
        setNotifications((prev) => 
          prev.map((n) => n.ID === notificationId ? { ...n, isRead: true } : n)
        );
      }
    } catch (err) {
      console.error("Failed to mark read:", err.message);
    }
  };

  // Handle Delete
  const handleDelete = async (notificationId) => {
    try {
      const data = await apiDeleteNotification(notificationId);
      if (data.success) {
        setNotifications((prev) => prev.filter((n) => n.ID !== notificationId));
      }
    } catch (err) {
      console.error("Failed to delete notification:", err.message);
    }
  };

  const handleTypeChange = (event, newType) => {
    if (newType !== null) {
      setSelectedType(newType);
      // Log filter change
      Log("frontend", "debug", "page", "Filter changed to: " + newType).catch(() => {});
    }
  };

  const handleTopNChange = (event, newLimit) => {
    if (newLimit !== null) {
      setTopN(newLimit);
    }
  };

  // Calculations for FilterBar display counts
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const totalCount = notifications.length;

  const filtered = selectedType === "All"
    ? notifications
    : notifications.filter((n) => n.Type === selectedType);

  const sorted = [...filtered].sort((a, b) => {
    if (a.isRead !== b.isRead) {
      return a.isRead ? 1 : -1;
    }
    const dateA = new Date(a.Timestamp.replace(" ", "T"));
    const dateB = new Date(b.Timestamp.replace(" ", "T"));
    return dateB - dateA;
  });

  const slicedNotifications = sorted.slice(0, topN);

  return (
    <Box sx={{ width: "100%", minHeight: "100vh", backgroundColor: "#08080F" }}>
      {/* [1] Page Header Strip */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#0E0E1A",
          borderBottom: "1px solid #1A1A2E",
          height: "48px",
          px: 3
        }}
      >
        <Typography
          sx={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "13px",
            color: "#6868A0",
            fontWeight: 600,
            letterSpacing: "0.5px"
          }}
        >
          PRIORITY NOTIFICATIONS
        </Typography>
        <Typography
          sx={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "12px",
            color: "#6868A0"
          }}
        >
          {slicedNotifications.length} shown
        </Typography>
      </Box>

      {/* [2] Controls Bar */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#08080F",
          borderBottom: "1px solid #1A1A2E",
          px: 3,
          py: 1,
          gap: 2
        }}
      >
        <Box sx={{ flexGrow: 1, width: "100%" }}>
          <FilterBar
            selectedType={selectedType}
            onTypeChange={handleTypeChange}
            unreadCount={unreadCount}
            totalCount={totalCount}
          />
        </Box>
        <Box sx={{ pr: 1 }}>
          <TopNSelector value={topN} onChange={handleTopNChange} />
        </Box>
      </Box>

      {/* [3] Notifications List Container */}
      <Box sx={{ px: 3, py: 2 }}>
        {error ? (
          <Alert severity="error" sx={{ borderRadius: 0 }}>{error}</Alert>
        ) : (
          <NotificationList
            notifications={slicedNotifications}
            loading={loading}
            onMarkRead={handleMarkRead}
            onDelete={handleDelete}
            emptyMessage={`No priority ${selectedType !== "All" ? selectedType : ""} notifications found`}
          />
        )}
      </Box>
    </Box>
  );
}
