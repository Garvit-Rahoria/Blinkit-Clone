import React, { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("blinkitToken"));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("blinkitUser");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setAuthLoading(false);
      return;
    }
    // Verify token validity on load
    apiRequest("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((userData) => {
        setUser(userData);
        localStorage.setItem("blinkitUser", JSON.stringify(userData));
      })
      .catch(() => {
        // Token invalid or expired
        logout();
      })
      .finally(() => {
        setAuthLoading(false);
      });
  }, [token]);

  function login(newToken, newUser) {
    localStorage.setItem("blinkitToken", newToken);
    localStorage.setItem("blinkitUser", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem("blinkitToken");
    localStorage.removeItem("blinkitUser");
    setToken(null);
    setUser(null);
  }

  const value = {
    token,
    user,
    isAuthenticated: Boolean(token && user),
    isAdmin: user?.role === "admin",
    authLoading,
    login,
    logout,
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

