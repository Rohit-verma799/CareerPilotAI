import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const checkAuth = async () => {
    try {
      const response = await API.get("/auth/me");
      if (response.data && (response.data.success || response.data.email || response.data.user)) {
        setIsLoggedIn(true);
        setUser(response.data.user || response.data);
      } else {
        setIsLoggedIn(false);
        setUser(null);
      }
    } catch (e) {
      setIsLoggedIn(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      setIsSubmitting(true);
      const response = await API.post("/auth/login", { email, password });
      setIsLoggedIn(true);
      setUser(response.data.user || response.data);
      navigate("/dashboard", { replace: true });
      return { success: true };
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data?.detail || "Login failed";
      return { success: false, message: errorMsg };
    } finally {
      setIsSubmitting(false);
    }
  };

  const signup = async (name, email, password) => {
    try {
      setIsSubmitting(true);
      const response = await API.post("/auth/register", { name, email, password });
      setIsLoggedIn(true);
      setUser(response.data.user || response.data);
      navigate("/dashboard", { replace: true });
      return { success: true };
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.response?.data?.detail || "Registration failed";
      return { success: false, message: errorMsg };
    } finally {
      setIsSubmitting(false);
    }
  };

  const logout = async () => {
    try {
      await API.post("/auth/logout");
    } catch (e) {
      console.error("Logout error:", e);
    } finally {
      setIsLoggedIn(false);
      setUser(null);
      navigate("/login");
    }
  };

  const googleLogin = async (credential) => {
    try {
      setIsSubmitting(true);
      const response = await API.post("/auth/googleLogin", { credential });
      setIsLoggedIn(true);
      setUser(response.data.user || response.data);
      navigate("/dashboard", { replace: true });
      return { success: true };
    } catch (e) {
      const errorMsg = e.response?.data?.message || "Google auth failed";
      return { success: false, message: errorMsg };
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateProfile = async (name) => {
    try {
      const res = await API.put("/auth/profile", { name });
      if (res.data.user) {
        setUser(res.data.user);
      }
      return { success: true };
    } catch (e) {
      return { success: false, message: e.response?.data?.message || "Failed to update profile" };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        user,
        isLoading,
        isSubmitting,
        login,
        signup,
        logout,
        googleLogin,
        checkAuth,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
