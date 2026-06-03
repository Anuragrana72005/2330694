import React, { useEffect } from "react";
import { 
  Card, 
  CardContent, 
  Box, 
  Chip, 
  Typography, 
  Button, 
  IconButton 
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { format } from "date-fns";
import { Log } from "logging_middleware/index.js";

const TYPE_CONFIGS = {
  Event: {
    bg: "rgba(124, 58, 237, 0.12)",
    border: "#7C3AED",
    chipBg: "rgba(124, 58, 237, 0.2)",
    chipText: "#A78BFA",
    label: "● EVENT"
  },
  Result: {
    bg: "rgba(0, 255, 178, 0.08)",
    border: "#00FFB2",
    chipBg: "rgba(0, 255, 178, 0.15)",
    chipText: "#00FFB2",
    label: "● RESULT"
  },
  Placement: {
    bg: "rgba(255, 184, 0, 0.08)",
    border: "#FFB800",
    chipBg: "rgba(255, 184, 0, 0.15)",
    chipText: "#FFB800",
    label: "● PLACEMENT"
  }
};

export default function NotificationCard({ notification, onMarkRead, onDelete }) {
  const { Type, Message, Timestamp, isRead } = notification;
  const config = TYPE_CONFIGS[Type] || TYPE_CONFIGS.Event;

  // Log on every render (no dependency array means runs on every render)
  useEffect(() => {
    Log("frontend", "debug", "component", "NotificationCard rendered: " + notification.ID).catch(() => {});
  });

  // Format timestamp using date-fns
  let formattedTime = "";
  try {
    const parsedDate = new Date(Timestamp.replace(" ", "T"));
    formattedTime = format(parsedDate, "MMM dd, yyyy h:mm a");
  } catch (err) {
    formattedTime = Timestamp; // fallback
  }

  const cardBg = isRead ? "#0E0E1A" : config.bg;
  const cardBorderLeft = isRead ? "3px solid #1A1A2E" : `3px solid ${config.border}`;
  const hoverBg = isRead ? "#141426" : `rgba(${Type === "Event" ? "124,58,237" : Type === "Result" ? "0,255,178" : "255,184,0"}, 0.18)`;

  const handleMarkReadClick = () => {
    Log("frontend", "info", "component", "Mark read clicked: " + notification.ID).catch(() => {});
    onMarkRead(notification.ID);
  };

  const handleDeleteClick = () => {
    Log("frontend", "warn", "component", "Delete clicked: " + notification.ID).catch(() => {});
    onDelete(notification.ID);
  };

  return (
    <Card
      sx={{
        backgroundColor: cardBg,
        borderLeft: cardBorderLeft,
        borderTop: "1px solid #1A1A2E",
        borderRight: "1px solid #1A1A2E",
        borderBottom: "1px solid #1A1A2E",
        transition: "background 150ms ease",
        "&:hover": {
          backgroundColor: hoverBg
        },
        mb: 0
      }}
    >
      <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
        {/* Row 1: Type Chip and Timestamp */}
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1.5 }}>
          <Chip
            label={config.label}
            sx={{
              backgroundColor: config.chipBg,
              color: config.chipText,
              borderRadius: 0,
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px",
              fontWeight: 600,
              height: 24,
              "& .MuiChip-label": { px: 1 }
            }}
          />
          <Typography
            variant="caption"
            sx={{
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "11px",
              color: "#6868A0"
            }}
          >
            {formattedTime}
          </Typography>
        </Box>

        {/* Row 2: Message Text */}
        <Typography
          sx={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "14px",
            color: isRead ? "#6868A0" : "#E8E8FF",
            fontWeight: isRead ? 400 : 600,
            mb: 2,
            lineHeight: 1.5
          }}
        >
          {Message}
        </Typography>

        {/* Row 3: Action Buttons */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 1 }}>
          {!isRead && (
            <Button
              variant="outlined"
              size="small"
              color="primary"
              onClick={handleMarkReadClick}
              sx={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "12px",
                py: 0.25,
                px: 1.5,
                borderRadius: 0,
                textTransform: "none",
                fontWeight: 600,
                height: 28
              }}
            >
              [ Mark Read ]
            </Button>
          )}
          <IconButton
            size="small"
            color="error"
            onClick={handleDeleteClick}
            sx={{
              borderRadius: 0,
              p: 0.5
            }}
          >
            <DeleteIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>
      </CardContent>
    </Card>
  );
}
