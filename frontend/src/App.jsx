import React from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import AuthCallback from "@/components/AuthCallback";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import ForgotPasswordPage from "@/pages/ForgotPasswordPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import UploadPage from "@/pages/UploadPage";
import AnalysisPage from "@/pages/AnalysisPage";
import DashboardPage from "@/pages/DashboardPage";
import ProfilePage from "@/pages/ProfilePage";
import ComparePage from "@/pages/ComparePage";
import TemplatesPage from "@/pages/TemplatesPage";
import TemplateBuilderPage from "@/pages/TemplateBuilderPage";
import CoverLetterPage from "@/pages/CoverLetterPage";
import JobsPage from "@/pages/JobsPage";
import InterviewPrepPage from "@/pages/InterviewPrepPage";
import PracticePage from "@/pages/PracticePage";
import TrackerPage from "@/pages/TrackerPage";
import { Toaster } from "sonner";
import "@/App.css";

function AppRouter() {
  const location = useLocation();

  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <Routes>
      {/* Public routes without Navbar (auth pages) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/signup" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

      {/* Routes with Navbar */}
      <Route path="/" element={<><Navbar /><HomePage /></>} />
      <Route path="/upload" element={<ProtectedRoute><Navbar /><UploadPage /></ProtectedRoute>} />
      <Route path="/analysis/:id" element={<ProtectedRoute><Navbar /><AnalysisPage /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Navbar /><DashboardPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Navbar /><ProfilePage /></ProtectedRoute>} />
      <Route path="/compare" element={<ProtectedRoute><Navbar /><ComparePage /></ProtectedRoute>} />
      <Route path="/templates" element={<ProtectedRoute><Navbar /><TemplatesPage /></ProtectedRoute>} />
      <Route path="/template-builder" element={<ProtectedRoute><Navbar /><TemplateBuilderPage /></ProtectedRoute>} />
      <Route path="/cover-letter" element={<ProtectedRoute><Navbar /><CoverLetterPage /></ProtectedRoute>} />
      <Route path="/practice" element={<ProtectedRoute><Navbar /><PracticePage /></ProtectedRoute>} />
      <Route path="/jobs" element={<ProtectedRoute><Navbar /><JobsPage /></ProtectedRoute>} />
      <Route path="/tracker" element={<ProtectedRoute><Navbar /><TrackerPage /></ProtectedRoute>} />
      <Route path="/interview-prep" element={<ProtectedRoute><Navbar /><PracticePage /></ProtectedRoute>} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col" data-testid="app-container">
          <Toaster position="top-right" richColors closeButton />
          <div className="flex-1">
            <AppRouter />
          </div>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
