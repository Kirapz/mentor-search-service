import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Mail, ArrowLeft, Loader2 } from "lucide-react";
import AuthLayout from "../components/AuthLayout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Вкажіть електронну пошту.");
      return;
    }

    setLoading(true);

    try {
      // TODO: Відправити запит на відновлення пароля
      // await fetch('/api/auth/forgot-password', {
      //   method: 'POST',
      //   body: JSON.stringify({ email })
      // });
      
      setTimeout(() => {
        setSent(true);
        setLoading(false);
      }, 700);
    } catch (err) {
      setError("Не вдалося обробити запит на відновлення пароля.");
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={Mail}
      title="Відновлення пароля"
      subtitle="Вкажіть електронну пошту для отримання інструкцій"
      footer={
        <Link
          to="/login"
          className="text-primary font-medium hover:underline"
        >
          <ArrowLeft className="mr-1 inline h-3 w-3" />
          Повернутися до входу
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-lg bg-primary/10 p-4 text-center text-sm text-foreground">
          Якщо обліковий запис із такою електронною поштою існує,
          інструкцію для відновлення пароля буде надіслано.
        </div>
      ) : (
        <>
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

            <Button
              type="submit"
              className="h-12 w-full font-medium"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Обробка запиту...
                </>
              ) : (
                "Надіслати інструкцію"
              )}
            </Button>
          </form>
        </>
      )}
    </AuthLayout>
  );
}