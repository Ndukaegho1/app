import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AuthContext = createContext(null);

// Helper to format API errors
function formatApiErrorDetail(detail) {
  if (detail == null) return "Something went wrong. Please try again.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail))
    return detail.map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e))).filter(Boolean).join(" ");
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // null = checking, false = not authenticated
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkAuth = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/auth/me`, { withCredentials: true });
      setUser(data.user);
    } catch (e) {
      setUser(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const register = async (email, password, name, role = 'patient') => {
    setError(null);
    try {
      const { data } = await axios.post(`${API}/auth/register`, { email, password, name, role }, { withCredentials: true });
      return { success: true, data };
    } catch (e) {
      const errorMsg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const verifyOtp = async (email, otp) => {
    setError(null);
    try {
      const { data } = await axios.post(`${API}/auth/verify-otp`, { email, otp }, { withCredentials: true });
      setUser(data.user);
      return { success: true, data };
    } catch (e) {
      const errorMsg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const resendOtp = async (email) => {
    setError(null);
    try {
      const { data } = await axios.post(`${API}/auth/resend-otp`, { email }, { withCredentials: true });
      return { success: true, data };
    } catch (e) {
      const errorMsg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const login = async (email, password) => {
    setError(null);
    try {
      const { data } = await axios.post(`${API}/auth/login`, { email, password }, { withCredentials: true });
      setUser(data.user);
      return { success: true, data };
    } catch (e) {
      const errorMsg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const logout = async () => {
    try {
      await axios.post(`${API}/auth/logout`, {}, { withCredentials: true });
    } catch (e) {
      console.error('Logout error:', e);
    }
    setUser(false);
  };

  const forgotPassword = async (email) => {
    setError(null);
    try {
      const { data } = await axios.post(`${API}/auth/forgot-password`, { email }, { withCredentials: true });
      return { success: true, data };
    } catch (e) {
      const errorMsg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const resetPassword = async (token, newPassword) => {
    setError(null);
    try {
      const { data } = await axios.post(`${API}/auth/reset-password`, { token, new_password: newPassword }, { withCredentials: true });
      return { success: true, data };
    } catch (e) {
      const errorMsg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const completeOnboarding = async (profileData) => {
    setError(null);
    try {
      await axios.put(`${API}/auth/complete-onboarding`, profileData, { withCredentials: true });
      setUser(prev => ({ ...prev, ...profileData, onboarding_completed: true }));
      return { success: true };
    } catch (e) {
      const errorMsg = formatApiErrorDetail(e.response?.data?.detail) || e.message;
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      setError,
      register,
      verifyOtp,
      resendOtp,
      login,
      logout,
      forgotPassword,
      resetPassword,
      completeOnboarding,
      checkAuth
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
