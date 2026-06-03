import React from "react";
import { Box, ToggleButtonGroup, ToggleButton, Typography } from "@mui/material";

export default function FilterBar({ 
  selectedType, 
  onTypeChange, 
  unreadCount, 
  totalCount 
}) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        justifyContent: "space-between",
        alignItems: { xs: "flex-start", sm: "center" },
        backgroundColor: "#0E0E1A",
        borderBottom: "1px solid #1A1A2E",
        padding: "12px 24px",
        gap: 2,
        width: "100%",
        boxSizing: "border-box"
      }}
    >
      {/* Left side: ToggleButtonGroup */}
      <ToggleButtonGroup
        value={selectedType}
        exclusive
        onChange={onTypeChange}
        aria-label="notification type filter"
        sx={{
          borderRadius: 0,
          "& .MuiToggleButtonGroup-grouped": {
            border: "1px solid #1A1A2E",
            "&:not(:first-of-type)": {
              marginLeft: "-1px"
            }
          }
        }}
      >
        {["All", "Event", "Result", "Placement"].map((type) => (
          <ToggleButton
            key={type}
            value={type}
            sx={{
              backgroundColor: "transparent",
              color: "#6868A0",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "12px",
              fontWeight: 500,
              height: "32px",
              borderRadius: 0,
              px: 2.5,
              textTransform: "none",
              transition: "all 150ms ease",
              border: "1px solid #1A1A2E",
              "&:hover": {
                borderColor: "#00FFB2",
                color: "#E8E8FF",
                backgroundColor: "rgba(0, 255, 178, 0.05)"
              },
              "&.Mui-selected": {
                backgroundColor: "#00FFB2",
                color: "#08080F",
                borderColor: "#00FFB2",
                fontWeight: 600,
                "&:hover": {
                  backgroundColor: "#00FFB2"
                }
              }
            }}
          >
            {type}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>

      {/* Right side: stats */}
      <Typography
        sx={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "12px",
          color: "#6868A0"
        }}
      >
        {unreadCount} unread &middot; {totalCount} total
      </Typography>
    </Box>
  );
}
