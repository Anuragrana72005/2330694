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
  Stack,
  LinearProgress
} from "@mui/material";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  // Password strength evaluator
  const getPasswordStrength = (pass) => {
    if (!pass) return { value: 0, color: "error", label: "" };
    if (pass.length < 6) return { value: 25, color: "error", label: "Weak" };
    
    const hasLetter = /[a-zA-Z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);
    const hasSpecial = /[^A-Za-z0-9]/.test(pass);

    let score = 50; // base value for length >= 6
    if (hasLetter && hasNumber) {
      score = 75;
    }
    if (hasLetter && hasNumber && hasSpecial) {
      score = 100;
    }

    let color = "warning";
    let label = "Medium";
    if (score === 25) { color = "error"; label = "Weak"; }
    else if (score === 50) { color = "warning"; label = "Medium"; }
    else if (score === 75) { color = "primary"; label = "Strong"; }
    else if (score === 100) { color = "success"; label = "Very Strong"; }

    return { value: score, color, label };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setLoading(true);

    const res = await register(name, email, password);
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
        minHeight: "calc(100vh - 64px)",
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
          CREATE ACCOUNT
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

        {/* Register Form */}
        <form onSubmit={handleSubmit}>
          <Stack spacing={2.5}>
            <TextField
              label="Full Name"
              type="text"
              fullWidth
              variant="outlined"
              value={name}
              onChange={(e) => setName(e.target.value)}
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

            <Box>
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
              {/* Password Strength Indicator */}
              {password && (
                <Box sx={{ mt: 1 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.5 }}>
                    <Typography 
                      sx={{ 
                        fontFamily: "'IBM Plex Mono', monospace", 
                        fontSize: "10px", 
                        color: "#6868A0" 
                      }}
                    >
                      Password Strength
                    </Typography>
                    <Typography 
                      sx={{ 
                        fontFamily: "'IBM Plex Mono', monospace", 
                        fontSize: "10px", 
                        color: strength.color === "primary" ? "#00FFB2" : strength.color === "success" ? "#00FFB2" : strength.color === "warning" ? "#FFB800" : "#FF4560",
                        fontWeight: 600
                      }}
                    >
                      {strength.label}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={strength.value}
                    color={strength.color}
                    sx={{
                      height: 4,
                      backgroundColor: "#1A1A2E",
                      "& .MuiLinearProgress-bar": {
                        // override theme secondary color for strong (primary should be primary main)
                        backgroundColor: strength.color === "primary" ? "#00FFB2" : undefined
                      }
                    }}
                  />
                </Box>
              )}
            </Box>

            <TextField
              label="Confirm Password"
              type="password"
              fullWidth
              variant="outlined"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
                "[ REGISTER ]"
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
                to="/login"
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
                Already have an account? <span style={{ color: "#00FFB2" }}>Login &rarr;</span>
              </Link>
            </Box>
          </Stack>
        </form>
      </Card>
    </Box>
  );
}
