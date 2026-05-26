import { useEffect, useState } from "react";
import {
  UserRound,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  ShieldCheck,
  Edit,
  Loader2,
  BookOpen,
  Briefcase,
  GraduationCap,
  BadgeDollarSign,
  Tag,
  Wrench,
  CalendarClock,
} from "lucide-react";
import {
  confirmBooking,
  getMyBookingsAsMentor,
  rejectBooking,
} from "@/api/bookingApi"; 
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { getMyMentorProfile } from "@/api/mentorApi";
import { getMyAvailabilitySlots } from "@/api/availabilityApi";
import { completeSession, getMySessions } from "@/api/sessionApi";

export default function MentorDashboardPage() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [expandSlots, setExpandSlots] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [sessionProcessingId, setSessionProcessingId] = useState(null);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [bookingError, setBookingError] = useState("");
  const [bookingMessage, setBookingMessage] = useState("");

  const verificationStatus =
    user?.mentorProfile?.verificationStatus || "PENDING";

  const statusLabels = {
    PENDING: "очікує модерації",
    APPROVED: "підтверджено",
    REJECTED: "відхилено",
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getMyMentorProfile();
        setProfile(data.profile);
      } catch {
        // профіль ще не заповнений — нічого не показуємо
      } finally {
        setProfileLoading(false);
      }
    };

    const loadSessions = async () => {
      try {
        const data = await getMySessions();
        setSessions(data.sessions || []);
      } catch {
        // якщо сесій ще немає — просто нічого не показуємо
      }
    };

    const loadSlots = async () => {
      try {
        const data = await getMyAvailabilitySlots();
        setSlots(data.slots || []);
      } catch {
        // слоти недоступні
      } finally {
        setSlotsLoading(false);
      }
    };

    const loadBookings = async () => {
      setLoadingBookings(true);
      setBookingError("");

      try {
        const data = await getMyBookingsAsMentor();
        setBookings(data.bookings || []);
      } catch (err) {
        setBookingError(err.message || "Не вдалося завантажити заявки.");
      } finally {
        setLoadingBookings(false);
      }
    };

    loadProfile();
    loadSessions();
    loadSlots();
    loadBookings();
  }, []);

  const handleConfirm = async (bookingId) => {
    const confirmed = window.confirm("Підтвердити це бронювання?");

    if (!confirmed) return;

    setProcessingId(bookingId);
    setBookingError("");
    setBookingMessage("");

    try {
      await confirmBooking(bookingId);
      setBookingMessage("Бронювання підтверджено.");
      const data = await getMyBookingsAsMentor();
      setBookings(data.bookings || []);
    } catch (err) {
      setBookingError(err.message || "Не вдалося підтвердити бронювання.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleCompleteSession = async (sessionId) => {
  const confirmed = window.confirm("Позначити консультацію як проведену?");

  if (!confirmed) return;

  setSessionProcessingId(sessionId);
  setBookingError("");
  setBookingMessage("");

  try {
    await completeSession(sessionId);
    setBookingMessage("Консультацію позначено як проведену.");

    const bookingsData = await getMyBookingsAsMentor();
    setBookings(bookingsData.bookings || []);

    const sessionsData = await getMySessions();
    setSessions(sessionsData.sessions || []);
  } catch (err) {
    setBookingError(err.message || "Не вдалося завершити консультацію.");
  } finally {
    setSessionProcessingId(null);
  }
};

  const handleReject = async (bookingId) => {
    const confirmed = window.confirm("Відхилити це бронювання?");

    if (!confirmed) return;

    setProcessingId(bookingId);
    setBookingError("");
    setBookingMessage("");

    try {
      await rejectBooking(bookingId);
      setBookingMessage("Бронювання відхилено. Слот знову доступний для бронювання.");
      const data = await getMyBookingsAsMentor();
      setBookings(data.bookings || []);
    } catch (err) {
      setBookingError(err.message || "Не вдалося відхилити бронювання.");
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (value) => {
    return new Date(value).toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatTime = (value) => {
    return new Date(value).toLocaleTimeString("uk-UA", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusLabel = (status) => {
    if (status === "PENDING") return "Очікує підтвердження";
    if (status === "CONFIRMED") return "Підтверджено";
    if (status === "REJECTED") return "Відхилено";
    if (status === "CANCELLED") return "Скасовано";
    return status;
  };

  const pendingBookings = bookings.filter((booking) => booking.status === "PENDING");
  const otherBookings = bookings.filter((booking) => booking.status !== "PENDING");

  const getSessionByBookingId = (bookingId) => {
  return sessions.find((session) => session.bookingId === bookingId);
  };

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-8">
      <section className="mb-5 rounded-xl border border-border bg-card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/30">
            <UserRound className="h-6 w-6 text-muted-foreground" />
          </div>

          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-foreground">
              {user?.fullName || "Наставник"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {user?.email} 
              {user?.phone ? ` · ${user.phone}` : ""} · Кабінет наставника
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background px-4 py-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs uppercase tracking-wide text-muted-foreground">
                Статус профілю
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-foreground">
              {statusLabels[verificationStatus] || verificationStatus}
            </p>
          </div>
        </div>
      </section>

      {verificationStatus !== "APPROVED" && (
        <section className="mb-5 rounded-xl border border-border bg-card p-4">
          <p className="text-sm text-muted-foreground">
            Профіль наставника ще не підтверджено адміністратором. Після
            схвалення він зможе відображатися в каталозі наставників.
          </p>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground">
              <CalendarDays className="h-4 w-4" />
              Нові заявки на консультації
            </h2>
          </div>

          {bookingError && (
            <div className="mb-4 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              {bookingError}
            </div>
          )}

          {bookingMessage && (
            <div className="mb-4 rounded-xl border border-primary/20 bg-primary/10 p-3 text-sm text-foreground">
              {bookingMessage}
            </div>
          )}

          {loadingBookings ? (
            <div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              Завантаження заявок...
            </div>
          ) : pendingBookings.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              Нові заявки на консультації відсутні.
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingBookings.map((booking) => (
                <article
                  key={booking.id}
                  className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {booking.menteeProfile?.user?.fullName || "Менті"}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {formatDate(booking.slot?.startTime)} · {formatTime(booking.slot?.startTime)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleConfirm(booking.id)}
                      disabled={processingId === booking.id}
                      className="flex items-center gap-1 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground disabled:opacity-60"
                    >
                      <CheckCircle className="h-3.5 w-3.5" />
                      {processingId === booking.id ? "Підтвердження..." : "Підтвердити"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(booking.id)}
                      disabled={processingId === booking.id}
                      className="flex items-center gap-1 rounded-md border border-border px-3 py-2 text-xs text-muted-foreground disabled:opacity-60"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {processingId === booking.id ? "Відхилення..." : "Відхилити"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {otherBookings.length > 0 && (
            <div className="mt-6 rounded-xl border border-border bg-background p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-foreground">
                Інші бронювання
              </h3>
              <div className="space-y-3">
                {otherBookings.map((booking) => {
  const session = getSessionByBookingId(booking.id);
  const canComplete =
    booking.status === "CONFIRMED" &&
    session &&
    session.status !== "COMPLETED" &&
    session.status !== "CANCELLED";

  return (
    <article key={booking.id} className="rounded-xl border border-border p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-foreground">
              {booking.menteeProfile?.user?.fullName || "Менті"}
            </span>

            <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {getStatusLabel(booking.status)}
            </span>

            {session && (
              <span className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground">
                Сесія:{" "}
                {session.status === "SCHEDULED"
                  ? "запланована"
                  : session.status === "COMPLETED"
                  ? "проведена"
                  : session.status}
              </span>
            )}
          </div>

          <p className="mt-2">
            {formatDate(booking.slot?.startTime)} ·{" "}
            {formatTime(booking.slot?.startTime)}
          </p>
        </div>

        {canComplete && (
          <button
            type="button"
            onClick={() => handleCompleteSession(session.id)}
            disabled={sessionProcessingId === session.id}
            className="flex items-center justify-center gap-1 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground disabled:opacity-60"
          >
            <CheckCircle className="h-3.5 w-3.5" />
            {sessionProcessingId === session.id
              ? "Завершення..."
              : "Завершити консультацію"}
          </button>
        )}
      </div>
    </article>
  );
})}
              </div>
            </div>
          )}
        </section>

        {/* Профіль наставника */}
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="mb-4 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground">
            <Edit className="h-4 w-4" />
            Профіль наставника
          </h2>

          {profileLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Завантаження...
            </div>
          ) : profile ? (
            <div className="mb-4 space-y-3">
              {profile.description && (
                <div className="flex gap-2">
                  <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <p className="text-sm text-foreground line-clamp-3">
                    {profile.description}
                  </p>
                </div>
              )}

              {profile.experience && (
                <div className="flex gap-2">
                  <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {profile.experience}
                  </p>
                </div>
              )}

              {profile.education && (
                <div className="flex gap-2">
                  <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {profile.education}
                  </p>
                </div>
              )}

              {profile.hourlyRate > 0 && (
                <div className="flex gap-2">
                  <BadgeDollarSign className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {profile.hourlyRate} грн/год
                  </p>
                </div>
              )}

              {profile.categories?.length > 0 && (
                <div className="flex gap-2">
                  <Tag className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="flex flex-wrap gap-1">
                    {profile.categories.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {profile.skills?.length > 0 && (
                <div className="flex gap-2">
                  <Wrench className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                  <div className="flex flex-wrap gap-1">
                    {profile.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {!profile.description &&
                !profile.experience &&
                !profile.education &&
                profile.hourlyRate === 0 &&
                !profile.categories?.length &&
                !profile.skills?.length && (
                  <p className="text-sm text-muted-foreground">
                    Профіль ще не заповнено. Натисніть кнопку нижче, щоб додати
                    інформацію.
                  </p>
                )}
            </div>
          ) : (
            <p className="mb-4 text-sm text-muted-foreground">
              Профіль ще не заповнено. Натисніть кнопку нижче, щоб додати
              інформацію.
            </p>
          )}

          <Link
            to="/mentor-profile/edit"
            className="block w-full rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground"
          >
            Редагувати профіль
          </Link>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground">
              <Clock className="h-4 w-4" />
              Найближчі сесії
            </h2>
          </div>

          {slotsLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Завантаження...
            </div>
          ) : slots.length === 0 ? (
            <p className="mb-4 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
              Доступних слотів ще немає. Додайте час, коли ви готові проводити
              консультації.
            </p>
          ) : (
            <div className="mb-4 space-y-2">
              {(expandSlots ? slots : slots.slice(0, 3)).map((slot) => {
                const start = new Date(slot.startTime);
                const end = new Date(slot.endTime);
                const dateStr = start.toLocaleDateString("uk-UA", {
                  day: "numeric",
                  month: "short",
                  weekday: "short",
                });
                const timeStr = `${start.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" })} – ${end.toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" })}`;

                return (
                  <article
                    key={slot.id}
                    className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2"
                  >
                    <CalendarClock className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {dateStr}
                      </p>
                      <p className="text-xs text-muted-foreground">{timeStr}</p>
                    </div>
                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      {slot.status === "AVAILABLE" ? "вільний" : slot.status}
                    </span>
                  </article>
                );
              })}
              {slots.length > 3 && (
                <button
                  type="button"
                  onClick={() => setExpandSlots(!expandSlots)}
                  className="mt-2 w-full rounded-md border border-border px-3 py-2 text-xs text-muted-foreground transition hover:bg-muted/50"
                >
                  {expandSlots ? "Згорнути" : "Розгорнути"}
                </button>
              )}
            </div>
          )}

          <Link
            to="/mentor-availability"
            className="block w-full rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-medium text-primary-foreground"
          >
            Керувати слотами
          </Link>
        </section>
      </div>
    </main>
  );
}
