import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, Send } from "lucide-react";
import { createComplaint, getMyComplaints } from "@/api/complaintApi";

export default function ComplaintsPage() {
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadComplaints = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyComplaints();
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message || "Не вдалося завантажити ваші скарги.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const getStatusLabel = (status) => {
    if (status === "OPEN") return "Відкрита";
    if (status === "IN_REVIEW") return "На розгляді";
    if (status === "RESOLVED") return "Вирішена";
    if (status === "REJECTED") return "Відхилена";
    return status || "Невідомо";
  };

  const getStatusClassName = (status) => {
    if (status === "RESOLVED") {
      return "border-primary/30 bg-primary/10 text-foreground";
    }

    if (status === "REJECTED") {
      return "border-destructive/30 bg-destructive/10 text-destructive";
    }

    return "border-border bg-muted/30 text-muted-foreground";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!reason.trim()) {
      setError("Вкажіть причину скарги.");
      return;
    }

    if (!description.trim()) {
      setError("Опишіть суть проблеми.");
      return;
    }

    try {
      setCreating(true);

      await createComplaint({
        reason,
        description,
      });

      setReason("");
      setDescription("");
      setMessage("Скаргу надіслано адміністратору.");

      await loadComplaints();
    } catch (err) {
      setError(err.message || "Не вдалося створити скаргу.");
    } finally {
      setCreating(false);
    }
  };

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-8">
      <section className="mb-6 rounded-xl border border-border bg-card p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/30">
            <AlertTriangle className="h-5 w-5 text-muted-foreground" />
          </div>

          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              Звернення до адміністратора
            </p>

            <h1 className="text-2xl font-semibold text-foreground">
              Скарги та звернення
            </h1>

            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Тут можна подати скаргу на проблему з консультацією, користувачем
              або роботою сервісу. Адміністратор перегляне звернення і змінить
              його статус.
            </p>
          </div>
        </div>
      </section>

      {error && (
        <div className="mb-5 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      {message && (
        <div className="mb-5 rounded-xl border border-primary/20 bg-primary/10 p-4 text-sm text-foreground">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Подати скаргу
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label
                htmlFor="reason"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Причина
              </label>

              <input
                id="reason"
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Наприклад: проблема з консультацією"
                className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Опис
              </label>

              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Опишіть ситуацію детальніше..."
                className="min-h-[140px] w-full resize-none rounded-lg border border-border bg-background px-3 py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-60"
            >
              {creating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Надсилання...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Надіслати скаргу
                </>
              )}
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 text-sm font-semibold text-foreground">
            Мої скарги
          </h2>

          {loading ? (
            <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-8">
              <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Завантаження скарг...
              </span>
            </div>
          ) : complaints.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center">
              <p className="text-sm text-muted-foreground">
                Ви ще не подавали скарг.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {complaints.map((complaint) => (
                <article
                  key={complaint.id}
                  className="rounded-xl border border-border bg-background p-4"
                >
                  <div className="mb-2 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {complaint.reason}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {complaint.createdAt
                          ? new Date(complaint.createdAt).toLocaleString(
                              "uk-UA"
                            )
                          : "Дата не вказана"}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full border px-2.5 py-1 text-xs ${getStatusClassName(
                        complaint.status
                      )}`}
                    >
                      {getStatusLabel(complaint.status)}
                    </span>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {complaint.description}
                  </p>

                  {complaint.reportedUserId && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      ID користувача: {complaint.reportedUserId}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}