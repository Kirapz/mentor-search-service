import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  GraduationCap,
  UserRound,
  LogIn,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const roleCode = user?.role?.code;

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive
        ? "text-foreground"
        : "text-muted-foreground hover:text-foreground"
    }`;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-semibold text-foreground">
              Mentor Search
            </p>
            <p className="text-[11px] text-muted-foreground">
              Сервіс пошуку наставника
            </p>
          </div>
        </Link>

        {isAuthenticated && (
          <nav className="hidden items-center gap-6 md:flex">
            {user?.role?.code === "mentee" && (
              <>
                <Link
                  to="/mentors"
                  className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
                >
                  Каталог наставників
                </Link>

                <NavLink to="/mentee-dashboard" className={navLinkClass}>
                  Кабінет
                </NavLink>
              </>
            )}

            {user?.role?.code === "mentor" && (
              <>
                <Link
                  to="/mentors"
                  className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
                >
                  Каталог наставників
                </Link>

                <NavLink to="/" className={navLinkClass}>
                  Кабінет
                </NavLink>
              </>
            )}

            {user?.role?.code !== "admin" && (
              <Link
                to="/booking"
                className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
              >
                Мій розклад
              </Link>
            )}

            {user?.role?.code !== "admin" && (
              <Link
                to="/complaints"
                className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
              >
                Скарги
              </Link>
            )}

            {roleCode === "admin" && (
              <NavLink to="/admin" className={navLinkClass}>
                Адмін-панель
              </NavLink>
            )}
          </nav>
        )}

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <div className="hidden items-center gap-2 rounded-full border border-border bg-background px-3 py-2 sm:flex">
                {roleCode === "admin" ? (
                  <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <UserRound className="h-4 w-4 text-muted-foreground" />
                )}

                <span className="max-w-36 truncate text-sm font-medium text-foreground">
                  {user?.fullName}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted/50 hover:text-foreground"
              >
                <LogOut className="h-4 w-4" />
                Вийти
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              <LogIn className="h-4 w-4" />
              Увійти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}