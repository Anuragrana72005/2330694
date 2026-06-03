import { createTheme } from "@mui/material";

export const theme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: "#08080F",
      paper: "#0E0E1A"
    },
    primary: {
      main: "#00FFB2",
      contrastText: "#08080F"
    },
    secondary: {
      main: "#7C3AED"
    },
    error: {
      main: "#FF4560"
    },
    warning: {
      main: "#FFB800"
    },
    success: {
      main: "#00FFB2"
    },
    text: {
      primary: "#E8E8FF",
      secondary: "#6868A0",
      disabled: "#3A3A5C"
    },
    divider: "#1A1A2E"
  },
  typography: {
    fontFamily: "'Space Grotesk', sans-serif",
    h1: { fontFamily: "'Space Grotesk', sans-serif" },
    h2: { fontFamily: "'Space Grotesk', sans-serif" },
    h3: { fontFamily: "'Space Grotesk', sans-serif" },
    h4: { fontFamily: "'Space Grotesk', sans-serif" },
    h5: { fontFamily: "'Space Grotesk', sans-serif" },
    h6: { fontFamily: "'Space Grotesk', sans-serif" },
    body1: { fontFamily: "'Space Grotesk', sans-serif" },
    body2: { fontFamily: "'Space Grotesk', sans-serif" },
    caption: { fontFamily: "'IBM Plex Mono', monospace" },
    overline: { fontFamily: "'IBM Plex Mono', monospace" }
  },
  shape: {
    borderRadius: 0
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: "1px solid #1A1A2E",
          background: "#0E0E1A",
          boxShadow: "none",
          borderRadius: 0
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          textTransform: "none",
          fontFamily: "'IBM Plex Mono', monospace",
          fontWeight: 600
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "11px"
        }
      }
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          "& .MuiOutlinedInput-root": {
            borderRadius: 0
          }
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: "#08080F",
          borderBottom: "1px solid #1A1A2E",
          boxShadow: "none"
        }
      }
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: "#1A1A2E"
        }
      }
    }
  }
});
