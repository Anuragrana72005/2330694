import React, { useState, useEffect } from "react";
import { 
  Box, 
  Typography, 
  Button, 
  Badge, 
  Snackbar, 
  Alert 
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { 
  getNotifications, 
  markRead, 
  markAllRead as apiMarkAllRead, 
  deleteNotification as apiDeleteNotification 
} from "../services/api";
import { connectSocket, disconnectSocket } from "../services/socket";
import FilterBar from "../components/FilterBar";
import NotificationList from "../components/NotificationList";
import { Log } from "logging_middleware/index.js";

export default function AllNotifications() {
  const { student } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedType, setSelectedType] = useState("All");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

  const fetchNotifications = async () => {
    if (!student?.id) return;
    try {
      setLoading(true);
      const data = await getNotifications(student.id);
      const list = data.notifications || [];
      setNotifications(list);
      setError("");
      
      // Log count loaded
      await Log("frontend", "debug", "page", "Loaded " + list.length + " notifications");
    } catch (err) {
      const errMsg = err.message || "Failed to load notifications";
      setError(errMsg);
      
      // Log failure
      await Log("frontend", "error", "page", "Failed to load notifications: " + errMsg);
    } finally {
      setLoading(false);
    }
  };

  // Initial Fetch & Socket Connection
  useEffect(() => {
    // Log mount
    Log("frontend", "info", "page", "AllNotifications page mounted").catch(() => {});

    if (student?.id) {
      fetchNotifications();
      
      const socket = connectSocket(student.id);
      
      socket.on("new_notification", (newNotif) => {
        setNotifications((prev) => [newNotif, ...prev]);

        let severity = "info";
        if (newNotif.Type === "Result") severity = "success";
        else if (newNotif.Type === "Placement") severity = "warning";

        setSnackbar({
          open: true,
          message: `New ${newNotif.Type} notification`,
          severity
        });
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

  // Handle Mark All Read
  const handleMarkAllRead = async () => {
    if (!student?.id) return;
    try {
      // Log trigger
      await Log("frontend", "info", "page", "Mark all read triggered");

      const data = await apiMarkAllRead(student.id);
      if (data.success) {
        setNotifications((prev) => 
          prev.map((n) => ({ ...n, isRead: true }))
        );
      }
    } catch (err) {
      console.error("Failed to mark all read:", err.message);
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
    }
  };

  const handleCloseSnackbar = (event, reason) => {
    if (reason === "clickaway") return;
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Calculations
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const totalCount = notifications.length;

  const filteredNotifications = selectedType === "All" 
    ? notifications 
    : notifications.filter((n) => n.Type === selectedType);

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
          ALL NOTIFICATIONS
        </Typography>
        <Badge
          badgeContent={unreadCount}
          sx={{
            "& .MuiBadge-badge": {
              backgroundColor: "#00FFB2",
              color: "#08080F",
              fontFamily: "'IBM Plex Mono', monospace",
              fontWeight: 700,
              borderRadius: 0,
              fontSize: "11px"
            }
          }}
        />
      </Box>

      {/* [2] Actions Bar */}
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
        <Button
          variant="outlined"
          color="primary"
          disabled={unreadCount === 0}
          onClick={handleMarkAllRead}
          sx={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "12px",
            whiteSpace: "nowrap",
            px: 3,
            height: "32px",
            borderColor: "#1A1A2E",
            color: "#00FFB2",
            borderRadius: 0,
            "&:hover": {
              borderColor: "#00FFB2",
              backgroundColor: "rgba(0, 255, 178, 0.05)"
            },
            "&.Mui-disabled": {
              borderColor: "#1A1A2E",
              color: "#3A3A5C"
            }
          }}
        >
          [ Mark All Read ]
        </Button>
      </Box>

      {/* [3] Notifications List Container */}
      <Box sx={{ px: 3, py: 2 }}>
        {error ? (
          <Alert severity="error" sx={{ borderRadius: 0 }}>{error}</Alert>
        ) : (
          <NotificationList
            notifications={filteredNotifications}
            loading={loading}
            onMarkRead={handleMarkRead}
            onDelete={handleDelete}
            emptyMessage={`No ${selectedType !== "All" ? selectedType : ""} notifications found`}
          />
        )}
      </Box>

      {/* [4] Real-time Snackbar Alert */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            borderRadius: 0,
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "13px",
            color: "#08080F",
            fontWeight: 600,
            boxShadow: "0 4px 20px rgba(0, 0, 0, 0.5)",
            "& .MuiAlert-icon": { color: "#08080F" }
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
