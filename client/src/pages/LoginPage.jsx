import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, Mail, Lock, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { loginUser } from "@/api/authApi";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const registrationSuccess = location.state?.registrationSuccess;
  const registeredEmail = location.state?.registeredEmail;
  const passwordResetSuccess = location.state?.passwordResetSuccess;

  const [email, setEmail] = useState(registeredEmail || "");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Вкажіть електронну пошту.");
      return;
    }

    if (!password.trim()) {
      setError("Вкажіть пароль.");
      return;
    }

    setLoading(true);

    try {
      const data = await loginUser({
        email: email.trim(),
        password,
      });

      login({
        token: data.token,
        user: data.user,
      });

      const roleCode = data.user.role.code;

      if (roleCode === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Не вдалося виконати вхід.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={LogIn}
      title="Вхід до системи"
      subtitle="Увійдіть до облікового запису веб-сервісу пошуку наставника"
      footer={
        <>
          Ще не маєте акаунта?{" "}
          <Link
            to="/register"
            className="text-primary font-medium hover:underline"
          >
            Зареєструватися
          </Link>
        </>
      }
    >
      {registrationSuccess && (
        <div className="mb-4 rounded-lg bg-primary/10 p-3 text-sm text-foreground">
          Обліковий запис створено. Тепер можна увійти.
        </div>
      )}

      {passwordResetSuccess && (
        <div className="mb-4 rounded-lg bg-primary/10 p-3 text-sm text-foreground">
          Пароль змінено. Увійдіть із новими даними.
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Електронна пошта</Label>
          <div className="relative">
            <Mail
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Пароль</Label>

            <Link
              to="/forgot-password"
              className="text-xs text-primary hover:underline"
            >
              Забули пароль?
            </Link>
          </div>

          <div className="relative">
            <Lock
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 pl-10"
              required
            />
          </div>
        </div>

        <Button
          type="submit"
          className="h-12 w-full font-medium"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Виконується вхід...
            </>
          ) : (
            "Увійти"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}