import React from "react";
import { Box, ToggleButtonGroup, ToggleButton, Typography } from "@mui/material";

export default function TopNSelector({ value, onChange }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
      <Typography
        sx={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "11px",
          color: "#6868A0",
          letterSpacing: "0.5px"
        }}
      >
        SHOW TOP
      </Typography>
      <ToggleButtonGroup
        value={value}
        exclusive
        onChange={onChange}
        aria-label="limit notifications display count"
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
        {[5, 10, 20, 50].map((num) => (
          <ToggleButton
            key={num}
            value={num}
            sx={{
              backgroundColor: "transparent",
              color: "#6868A0",
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: "12px",
              fontWeight: 500,
              height: "32px",
              borderRadius: 0,
              px: 2,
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
            {num}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
