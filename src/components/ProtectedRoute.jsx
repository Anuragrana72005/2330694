import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Box, CircularProgress } from "@mui/material";
import { Log } from "logging_middleware/index.js";

export default function ProtectedRoute({ children }) {
  const { student, loading } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !student) {
      Log("frontend", "warn", "auth", "Unauthenticated access attempt to: " + location.pathname).catch(() => {});
    }
  }, [student, loading, location]);

  if (loading) {
    return (
      <Box 
        sx={{ 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center", 
          minHeight: "100vh", 
          backgroundColor: "#08080F" 
        }}
      >
        <CircularProgress sx={{ color: "#00FFB2" }} />
      </Box>
    );
  }

  if (!student) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
