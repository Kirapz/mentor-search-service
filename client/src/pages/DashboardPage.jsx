import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import MenteeDashboardPage from "./MenteeDashboardPage";
import MentorDashboardPage from "./MentorDashboardPage";

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl p-6 md:p-8">
        <p className="text-sm text-muted-foreground">Завантаження...</p>
      </main>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const roleCode = user.role?.code;

  if (roleCode === "admin") {
    return <Navigate to="/admin" replace />;
  }

  if (roleCode === "mentor") {
    return <MentorDashboardPage />;
  }

  return <MenteeDashboardPage />;
}