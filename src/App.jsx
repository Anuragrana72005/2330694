import React, { useEffect } from "react";
import { 
  BrowserRouter, 
  Routes, 
  Route, 
  Navigate, 
  useLocation, 
  useNavigate 
} from "react-router-dom";
import { 
  ThemeProvider, 
  CssBaseline, 
  AppBar, 
  Toolbar, 
  Box, 
  Typography, 
  Tabs, 
  Tab, 
  Button 
} from "@mui/material";
import { theme } from "./theme";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AllNotifications from "./pages/AllNotifications";
import PriorityNotifications from "./pages/PriorityNotifications";
import { Log } from "logging_middleware/index.js";

// Navbar layout that uses hooks
function AppNavbar() {
  const { student, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentPath = location.pathname;
  let tabValue = false;
  if (currentPath === "/notifications") tabValue = 0;
  if (currentPath === "/priority") tabValue = 1;

  const handleTabChange = (event, newValue) => {
    if (newValue === 0) navigate("/notifications");
    if (newValue === 1) navigate("/priority");
  };

  const handleLogoClick = () => {
    navigate("/");
  };

  return (
    <AppBar position="static">
      <Toolbar sx={{ justifyContent: "space-between", minHeight: 64, px: 3 }}>
        {/* Left: Logo box & Title */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, cursor: "pointer" }} onClick={handleLogoClick}>
          <Box
            sx={{
              width: 32,
              height: 32,
              backgroundColor: "#00FFB2",
              color: "#08080F",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: "14px"
            }}
          >
            No
          </Box>
          <Typography
            sx={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: "16px",
              fontWeight: 600,
              color: "#E8E8FF"
            }}
          >
            NotifyOS
          </Typography>
        </Box>

        {/* Center: Tabs navigation */}
        <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "center" }}>
          {student && (
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              textColor="primary"
              indicatorColor="primary"
              sx={{
                "& .MuiTabs-indicator": {
                  backgroundColor: "#00FFB2"
                }
              }}
            >
              <Tab
                label="All Notifications"
                sx={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "14px",
                  color: "#6868A0",
                  "&.Mui-selected": {
                    color: "#00FFB2"
                  }
                }}
              />
              <Tab
                label="Priority"
                sx={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "14px",
                  color: "#6868A0",
                  "&.Mui-selected": {
                    color: "#00FFB2"
                  }
                }}
              />
            </Tabs>
          )}
        </Box>

        {/* Right: User Profile & Actions */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          {student ? (
            <>
              <Typography
                sx={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "12px",
                  color: "#6868A0",
                  display: { xs: "none", sm: "block" }
                }}
              >
                {student.name}
              </Typography>
              <Button
                variant="outlined"
                color="primary"
                size="small"
                onClick={logout}
                sx={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "11px",
                  borderRadius: 0,
                  px: 2,
                  py: 0.5,
                  borderColor: "#1A1A2E",
                  color: "#00FFB2",
                  "&:hover": {
                    borderColor: "#00FFB2",
                    backgroundColor: "rgba(0, 255, 178, 0.05)"
                  }
                }}
              >
                [ Logout ]
              </Button>
            </>
          ) : (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              onClick={() => navigate("/login")}
              sx={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: "11px",
                borderRadius: 0,
                px: 2,
                py: 0.5,
                borderColor: "#1A1A2E",
                color: "#00FFB2",
                "&:hover": {
                  borderColor: "#00FFB2",
                  backgroundColor: "rgba(0, 255, 178, 0.05)"
                }
              }}
            >
              [ Login ]
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

// Inner routes container to gain location context
function AppRoutes() {
  const { student, loading } = useAuth();

  // Log on app mounted
  useEffect(() => {
    Log("frontend", "info", "config", "App mounted, checking auth").catch(() => {});
  }, []);

  // Log when student becomes authenticated
  useEffect(() => {
    if (!loading && student?.email) {
      Log("frontend", "info", "auth", "User authenticated: " + student.email).catch(() => {});
    }
  }, [student, loading]);

  return (
    <>
      <AppNavbar />
      <Box sx={{ minHeight: "calc(100vh - 64px)", backgroundColor: "#08080F" }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route 
            path="/notifications" 
            element={
              <ProtectedRoute>
                <AllNotifications />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/priority" 
            element={
              <ProtectedRoute>
                <PriorityNotifications />
              </ProtectedRoute>
            } 
          />
          
          <Route path="/" element={<Navigate to="/notifications" replace />} />
          <Route path="*" element={<Navigate to="/notifications" replace />} />
        </Routes>
      </Box>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
