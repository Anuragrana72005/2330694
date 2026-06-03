import React, { createContext, useContext, useState, useEffect } from "react";
import { loginStudent, registerStudent } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem("auth_token");
    const savedStudent = localStorage.getItem("student_user");
    if (savedToken && savedStudent) {
      try {
        setStudent(JSON.parse(savedStudent));
      } catch (err) {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("student_user");
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await loginStudent(email, password);
      if (data.success && data.token && data.student) {
        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("student_user", JSON.stringify(data.student));
        setStudent(data.student);
        return { success: true };
      }
      return { success: false, error: "Authentication failed" };
    } catch (err) {
      const msg = err.response?.data?.error || "Login failed. Please check your credentials.";
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const data = await registerStudent(name, email, password);
      if (data.success && data.token && data.student) {
        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("student_user", JSON.stringify(data.student));
        setStudent(data.student);
        return { success: true };
      }
      return { success: false, error: "Registration failed" };
    } catch (err) {
      const msg = err.response?.data?.error || "Registration failed. Email might already exist.";
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("student_user");
    setStudent(null);
  };

  const value = {
    student,
    isAuthenticated: !!student,
    loading,
    login,
    register,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
