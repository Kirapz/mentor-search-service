import React, { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser } from "@/api/authApi";

const AuthContext = createContext(null);

const TOKEN_STORAGE_KEY = "mentor_search_token";
const USER_STORAGE_KEY = "mentor_search_user";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem(USER_STORAGE_KEY);

    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    const restoreSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser(token);

        setUser(data.user);
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      } catch {
        logout();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [token]);

  const login = ({ token: receivedToken, user: receivedUser }) => {
    setToken(receivedToken);
    setUser(receivedUser);

    localStorage.setItem(TOKEN_STORAGE_KEY, receivedToken);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(receivedUser));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setLoading(false);

    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}