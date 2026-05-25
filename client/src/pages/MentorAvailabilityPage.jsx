import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import {
  createMyAvailabilitySlot,
  deleteMyAvailabilitySlot,
  getMyAvailabilitySlots,
} from "@/api/availabilityApi";

export default function MentorAvailabilityPage() {
  const [slots, setSlots] = useState([]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadSlots = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMyAvailabilitySlots();
      setSlots(data.slots || []);
    } catch (err) {
      setError(err.message || "Не вдалося завантажити слоти.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlots();
  }, []);

  const toISOStringFromLocalInput = (value) => {
    if (!value) return "";
    return new Date(value).toISOString();
  };

  const formatSlotDate = (value) => {
    return new Date(value).toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatSlotTime = (value) => {
    return new Date(value).toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!startTime || !endTime) {
      setError("Потрібно вказати час початку і завершення.");
      return;
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (end <= start) {
      setError("Час завершення має бути пізніше часу початку.");
      return;
    }

    const durationHours = (end - start) / (1000 * 60 * 60);
    if (durationHours > 4) {
      setError("Тривалість слоту не може перевищувати 4 години.");
      return;
    }

    try {
      setCreating(true);

      await createMyAvailabilitySlot({
        startTime: toISOStringFromLocalInput(startTime),
        endTime: toISOStringFromLocalInput(endTime),
      });

      setStartTime("");
      setEndTime("");
      setMessage("Слот доступності створено.");
      await loadSlots();
    } catch (err) {
      setError(err.message || "Не вдалося створити слот.");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteSlot = async (slotId) => {
    const confirmed = window.confirm("Видалити цей слот доступності?");

    if (!confirmed) return;

    setError("");
    setMessage("");
    setDeletingId(slotId);

    try {
      await deleteMyAvailabilitySlot(slotId);
      setMessage("Слот видалено.");
      setSlots((current) => current.filter((slot) => slot.id !== slotId));
    } catch (err) {
      setError(err.message || "Не вдалося видалити слот.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl p-6 md:p-8">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Повернутися до кабінету
        </Link>
      </div>

      <section className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">
          Доступні часові слоти
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Додайте проміжки часу, у які менті зможуть бронювати консультації. Максимальна тривалість одного слоту — 4 години.
        </p>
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

      <section className="mb-6 rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Plus className="h-4 w-4" />
          Додати новий слот
        </h2>

        <form onSubmit={handleCreateSlot} className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="startTime"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Початок
            </label>
            <input
              id="startTime"
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary"
            />
          </div>

          <div>
            <label
              htmlFor="endTime"
              className="mb-2 block text-sm font-medium text-foreground"
            >
              Завершення
            </label>
            <input
              id="endTime"
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={creating}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground disabled:opacity-60"
            >
              {creating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Створення...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Додати слот
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <CalendarDays className="h-4 w-4" />
          Мої слоти
        </h2>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-8">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Завантаження слотів...
            </span>
          </div>
        ) : slots.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="text-sm text-muted-foreground">
              Ви ще не додали жодного слота доступності.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {slots.map((slot) => (
              <div
                key={slot.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    {formatSlotDate(slot.startTime)}
                  </div>

                  <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    {formatSlotTime(slot.startTime)} —{" "}
                    {formatSlotTime(slot.endTime)}
                  </div>

                  <div className="mt-2">
                    <span className="rounded-full border border-border bg-muted/30 px-2.5 py-1 text-xs text-muted-foreground">
                      {slot.status === "AVAILABLE"
                        ? "Доступний"
                        : slot.status === "BOOKED"
                        ? "Заброньований"
                        : "Недоступний"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteSlot(slot.id)}
                  disabled={slot.status === "BOOKED" || deletingId === slot.id}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingId === slot.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Видалення...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      Видалити
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}