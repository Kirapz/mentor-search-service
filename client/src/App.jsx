import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
} from "react-router-dom";

import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import MentorCatalogPage from "./pages/MentorCatalogPage";
import MentorProfilePage from "./pages/MentorProfilePage";
import BookingPage from "./pages/BookingPage";
import AdminPanelPage from "./pages/AdminPanelPage";
import EditMentorProfilePage from "./pages/EditMentorProfilePage";
import MentorAvailabilityPage from "./pages/MentorAvailabilityPage";
import ComplaintsPage from "./pages/ComplaintsPage";
import MenteeDashboardPage from "./pages/MenteeDashboardPage";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import MainLayout from "./components/MainLayout";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/mentors" element={<MentorCatalogPage />} />
            <Route path="/mentors/:id" element={<MentorProfilePage />} />
            <Route path="/booking" element={<BookingPage />} />
            <Route path="/mentee-dashboard" element={<MenteeDashboardPage />} />
            <Route path="/mentor-profile/edit" element={<EditMentorProfilePage />} />
            <Route path="/mentor-availability" element={<MentorAvailabilityPage />} />
            <Route path="/complaints" element={<ComplaintsPage />} />
            
            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminPanelPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;