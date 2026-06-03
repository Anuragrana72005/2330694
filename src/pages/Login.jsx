import React, { useState } from "react";
import { 
  Box, 
  Card, 
  Typography, 
  TextField, 
  Button, 
  Alert, 
  Link,
  CircularProgress,
  Stack
} from "@mui/material";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    setError("");
    setLoading(true);
    
    const res = await login(email, password);
    setLoading(false);
    
    if (res.success) {
      navigate("/notifications");
    } else {
      setError(res.error);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "calc(100vh - 64px)", // accounts for header appbar height
        backgroundColor: "#08080F",
        py: 4
      }}
    >
      <Card
        sx={{
          width: 400,
          maxWidth: "90vw",
          backgroundColor: "#0E0E1A",
          border: "1px solid #1A1A2E",
          borderTop: "3px solid #00FFB2",
          padding: "40px",
          borderRadius: 0,
          boxShadow: "none"
        }}
      >
        {/* Header Title */}
        <Typography
          variant="h5"
          sx={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "24px",
            color: "#E8E8FF",
            fontWeight: 700,
            mb: 0.5,
            textAlign: "center"
          }}
        >
          SIGN IN
        </Typography>
        <Typography
          sx={{
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: "12px",
            color: "#6868A0",
            mb: 4,
            textAlign: "center"
          }}
        >
          Access your notifications
        </Typography>

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <Stack spacing={3} sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <TextField
              label="Email Address"
              type="email"
              fullWidth
              variant="outlined"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputLabelProps={{
                style: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "13px" }
              }}
              inputProps={{
                style: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "14px" }
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 0,
                  "& fieldset": { borderColor: "#1A1A2E" },
                  "&:hover fieldset": { borderColor: "#00FFB2" },
                  "&.Mui-focused fieldset": { borderColor: "#00FFB2" }
                }
              }}
            />

            <TextField
              label="Password"
              type="password"
              fullWidth
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputLabelProps={{
                style: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "13px" }
              }}
              inputProps={{
                style: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "14px" }
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 0,
                  "& fieldset": { borderColor: "#1A1A2E" },
                  "&:hover fieldset": { borderColor: "#00FFB2" },
                  "&.Mui-focused fieldset": { borderColor: "#00FFB2" }
                }
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                backgroundColor: "#00FFB2",
                color: "#08080F",
                fontFamily: "'IBM Plex Mono', monospace",
                fontWeight: 700,
                fontSize: "14px",
                py: 1.5,
                borderRadius: 0,
                "&:hover": {
                  backgroundColor: "#00E09E"
                },
                "&.Mui-disabled": {
                  backgroundColor: "#00FFB2",
                  opacity: 0.5,
                  color: "#08080F"
                }
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: "#08080F" }} />
              ) : (
                "[ SIGN IN ]"
              )}
            </Button>

            {error && (
              <Alert 
                severity="error" 
                sx={{ 
                  borderRadius: 0, 
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: "13px",
                  backgroundColor: "rgba(255, 69, 96, 0.1)",
                  border: "1px solid #FF4560",
                  color: "#FF4560",
                  "& .MuiAlert-icon": { color: "#FF4560" }
                }}
              >
                {error}
              </Alert>
            )}

            <Box sx={{ textAlign: "center", mt: 1 }}>
              <Link
                component={RouterLink}
                to="/register"
                sx={{
                  fontFamily: "'IBM Plex Mono', monospace",
                  fontSize: "12px",
                  color: "#6868A0",
                  textDecoration: "none",
                  "&:hover": {
                    color: "#00FFB2"
                  }
                }}
              >
                Don't have an account? <span style={{ color: "#00FFB2" }}>Register &rarr;</span>
              </Link>
            </Box>
          </Stack>
        </form>
      </Card>
    </Box>
  );
}
