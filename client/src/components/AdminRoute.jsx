import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function AdminRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">Перевірка доступу...</p>
      </div>
    );
  }

  if (!user || user.role?.code !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}