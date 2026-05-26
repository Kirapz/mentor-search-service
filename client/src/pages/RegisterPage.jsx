import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserPlus, Mail, Lock, UserRound, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import { registerUser } from "@/api/authApi";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("mentee");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim()) {
      setError("Вкажіть ім’я користувача.");
      return;
    }

    if (!email.trim()) {
      setError("Вкажіть електронну пошту.");
      return;
    }

    if (password.length < 6) {
      setError("Пароль повинен містити щонайменше 6 символів.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Паролі не збігаються.");
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
        phone: phone.trim(),
      });

      navigate("/login", {
        state: {
          registrationSuccess: true,
          registeredEmail: email.trim(),
          registeredRole: role,
        },
      });
    } catch (err) {
      setError(err.message || "Не вдалося створити обліковий запис.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={UserPlus}
      title="Створення облікового запису"
      subtitle="Зареєструйтеся, щоб користуватися сервісом пошуку наставника"
      footer={
        <>
          Уже маєте акаунт?{" "}
          <Link
            to="/login"
            className="text-primary font-medium hover:underline"
          >
            Увійти
          </Link>
        </>
      }
    >
      {error && (
        <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Ім’я та прізвище</Label>
          <div className="relative">
            <UserRound
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="fullName"
              type="text"
              placeholder="Вкажіть повне ім’я"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-12 pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">Тип облікового запису</Label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="mentee">Менті — шукаю наставника</option>
            <option value="mentor">Наставник — надаю консультації</option>
          </select>
        </div>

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
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
  <Label htmlFor="phone">Номер телефону</Label>
  <div className="relative">
    <Input
      id="phone"
      type="tel"
      autoComplete="tel"
      placeholder="+380..."
      value={phone}
      onChange={(e) => setPhone(e.target.value)}
      className="h-12"
    />
  </div>
</div>

        <div className="space-y-2">
          <Label htmlFor="password">Пароль</Label>
          <div className="relative">
            <Lock
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 pl-10"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Підтвердження пароля</Label>
          <div className="relative">
            <Lock
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
              Створення акаунта...
            </>
          ) : (
            "Створити акаунт"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}