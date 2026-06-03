import React from "react";
import { Box, Stack, Skeleton, Typography } from "@mui/material";
import NotificationsOffIcon from "@mui/icons-material/NotificationsOff";
import NotificationCard from "./NotificationCard";

export default function NotificationList({ 
  notifications, 
  loading, 
  onMarkRead, 
  onDelete, 
  emptyMessage = "No notifications found" 
}) {
  
  if (loading) {
    return (
      <Stack spacing="1px" sx={{ width: "100%" }}>
        {[...Array(5)].map((_, i) => (
          <Skeleton
            key={i}
            variant="rectangular"
            height={80}
            animation="pulse"
            sx={{
              backgroundColor: "#1A1A2E",
              borderRadius: 0
            }}
          />
        ))}
      </Stack>
    );
  }

  if (!notifications || notifications.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          py: 8,
          px: 2,
          textAlign: "center"
        }}
      >
        <NotificationsOffIcon sx={{ color: "#3A3A5C", fontSize: 40, mb: 1 }} />
        <Typography
          sx={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "14px",
            color: "#3A3A5C"
          }}
        >
          {emptyMessage}
        </Typography>
      </Box>
    );
  }

  return (
    <Stack 
      spacing={0} 
      sx={{ 
        width: "100%",
        borderBottom: "1px solid #1A1A2E" // caps the end of the list
      }}
    >
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.ID}
          notification={notification}
          onMarkRead={onMarkRead}
          onDelete={onDelete}
        />
      ))}
    </Stack>
  );
}
