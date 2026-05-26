import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  Loader2,
  Search,
  UserRound,
  X,
  Star,
  MessageSquare,
} from "lucide-react";
import {
  getMyBookingsAsMentee,
  getMyBookingsAsMentor,
  cancelBooking,
} from "@/api/bookingApi";
import {
  getConversation,
  sendMessage,
} from "@/api/messageApi";
import { useAuth } from "@/context/AuthContext";
import { getMySessions } from "@/api/sessionApi";
import { createReview } from "@/api/reviewApi";

const weekDays = [
  { key: 1, label: "Понеділок" },
  { key: 2, label: "Вівторок" },
  { key: 3, label: "Середа" },
  { key: 4, label: "Четвер" },
  { key: 5, label: "П’ятниця" },
  { key: 6, label: "Субота" },
  { key: 0, label: "Неділя" },
];

export default function BookingPage() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [sessions, setSessions] = useState([]);

const [reviewRating, setReviewRating] = useState(5);
const [reviewComment, setReviewComment] = useState("");
const [reviewLoading, setReviewLoading] = useState(false);
const [reviewMessage, setReviewMessage] = useState("");
const [cancelProcessingId, setCancelProcessingId] = useState(null);

const [conversationMessages, setConversationMessages] = useState([]);
const [messageText, setMessageText] = useState("");
const [messagesLoading, setMessagesLoading] = useState(false);
const [messageSending, setMessageSending] = useState(false);
const [messageError, setMessageError] = useState("");
const [selectedReceiverUserId, setSelectedReceiverUserId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const roleCode = user?.role?.code;

  useEffect(() => {
    const loadPageData = async () => {
      setLoading(true);
      setError("");

      try {
        let bookingsData;

        if (roleCode === "mentee") {
          bookingsData = await getMyBookingsAsMentee();
        } else if (roleCode === "mentor") {
          bookingsData = await getMyBookingsAsMentor();
        } else {
          bookingsData = { bookings: [] };
        }

        setBookings(bookingsData.bookings || []);

        if (roleCode === "mentee" || roleCode === "mentor") {
          const sessionsData = await getMySessions();
          setSessions(sessionsData.sessions || []);
        }
      } catch (err) {
        setError(err.message || "Не вдалося завантажити розклад.");
      } finally {
        setLoading(false);
      }
    };

    if (roleCode) {
      loadPageData();
    }
  }, [roleCode]);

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
    return status || "Невідомо";
  };

  const getStatusClassName = (status) => {
    if (status === "CONFIRMED") {
      return "border-primary/30 bg-primary/10 text-foreground";
    }

    if (status === "REJECTED" || status === "CANCELLED") {
      return "border-destructive/30 bg-destructive/10 text-destructive";
    }

    return "border-border bg-muted/30 text-muted-foreground";
  };

  const getBookingPersonName = (booking) => {
    if (roleCode === "mentee") {
      return booking.mentorProfile?.user?.fullName || "Наставник";
    }

    if (roleCode === "mentor") {
      return booking.menteeProfile?.user?.fullName || "Менті";
    }

    return "Користувач";
  };

  const getBookingPersonEmail = (booking) => {
    if (roleCode === "mentee") {
      return booking.mentorProfile?.user?.email || "";
    }

    if (roleCode === "mentor") {
      return booking.menteeProfile?.user?.email || "";
    }

    return "";
  };

  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const aTime = new Date(a.slot?.startTime || a.createdAt).getTime();
      const bTime = new Date(b.slot?.startTime || b.createdAt).getTime();

      return aTime - bTime;
    });
  }, [bookings]);

  const bookingsByWeekDay = useMemo(() => {
    const grouped = {
      0: [],
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
    };

    sortedBookings.forEach((booking) => {
      if (!booking.slot?.startTime) return;

      const day = new Date(booking.slot.startTime).getDay();
      grouped[day].push(booking);
    });

    return grouped;
  }, [sortedBookings]);

  const totalCount = bookings.length;

  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const rejectedCount = bookings.filter(
    (booking) => booking.status === "REJECTED"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "CANCELLED"
  ).length;

  const selectedSession = selectedBooking
  ? sessions.find((session) => session.bookingId === selectedBooking.id)
  : null;

 const canLeaveReview =
  roleCode === "mentee" &&
  selectedBooking?.status === "CONFIRMED" &&
  selectedSession?.status === "COMPLETED" &&
  !selectedSession.review;

  const handleSubmitReview = async (e) => {
  e.preventDefault();

  if (!selectedSession) {
    setError("Не знайдено консультацію для цього бронювання.");
    return;
  }

  setReviewLoading(true);
  setReviewMessage("");
  setError("");

  try {
    await createReview({
      sessionId: selectedSession.id,
      rating: reviewRating,
      comment: reviewComment,
    });

    setReviewMessage("Відгук збережено.");
    setReviewComment("");
    setReviewRating(5);

    const sessionsData = await getMySessions();
    setSessions(sessionsData.sessions || []);
  } catch (err) {
    setError(err.message || "Не вдалося залишити відгук.");
  } finally {
    setReviewLoading(false);
  }
};

const getSessionByBookingId = (bookingId) => {
  return sessions.find((session) => session.bookingId === bookingId);
};

const getSessionStatusLabel = (status) => {
  if (status === "SCHEDULED") return "Консультація запланована";
  if (status === "COMPLETED") return "Консультація проведена";
  if (status === "CANCELLED") return "Консультація скасована";
  return status || "Сесію ще не створено";
};

const handleCancelBooking = async (bookingId) => {
  const confirmed = window.confirm("Скасувати це бронювання?");

  if (!confirmed) return;

  setCancelProcessingId(bookingId);
  setError("");

  try {
    await cancelBooking(bookingId);

    let bookingsData;

    if (roleCode === "mentee") {
      bookingsData = await getMyBookingsAsMentee();
    } else if (roleCode === "mentor") {
      bookingsData = await getMyBookingsAsMentor();
    }

    setBookings(bookingsData?.bookings || []);

    if (roleCode === "mentee" || roleCode === "mentor") {
      const sessionsData = await getMySessions();
      setSessions(sessionsData.sessions || []);
    }
  } catch (err) {
    setError(err.message || "Не вдалося скасувати бронювання.");
  } finally {
    setCancelProcessingId(null);
  }
};

const canCancelBooking = (booking) => {
  const session = getSessionByBookingId(booking.id);

  if (booking.status === "CANCELLED" || booking.status === "REJECTED") {
    return false;
  }

  if (session?.status === "COMPLETED") {
    return false;
  }

  if (roleCode === "mentee") {
    return booking.status === "PENDING" || booking.status === "CONFIRMED";
  }

  if (roleCode === "mentor") {
    return booking.status === "CONFIRMED";
  }

  return false;
};

const getReceiverUserId = (booking) => {
  if (!booking) return null;

  if (roleCode === "mentee") {
    return booking.mentorProfile?.user?.id || null;
  }

  if (roleCode === "mentor") {
    return booking.menteeProfile?.user?.id || null;
  }

  return null;
};

const handleOpenBooking = async (booking) => {
  setSelectedBooking(booking);
  setConversationMessages([]);
  setMessageText("");
  setMessageError("");

  const receiverUserId = getReceiverUserId(booking);

  if (!receiverUserId) return;

  setSelectedReceiverUserId(receiverUserId);
  setMessagesLoading(true);

  try {
    const data = await getConversation(receiverUserId);
    setConversationMessages(data.messages || []);
  } catch (err) {
    setMessageError(err.message || "Не вдалося завантажити повідомлення.");
  } finally {
    setMessagesLoading(false);
  }
};

const handleSendMessage = async (e) => {
  e.preventDefault();

  if (!selectedReceiverUserId) {
    setMessageError("Не вдалося визначити отримувача повідомлення.");
    return;
  }

  if (!messageText.trim()) {
    setMessageError("Повідомлення не може бути порожнім.");
    return;
  }

  setMessageSending(true);
  setMessageError("");

  try {
    await sendMessage({
      receiverUserId: selectedReceiverUserId,
      text: messageText,
    });

    setMessageText("");

    const data = await getConversation(selectedReceiverUserId);
    setConversationMessages(data.messages || []);
  } catch (err) {
    setMessageError(err.message || "Не вдалося надіслати повідомлення.");
  } finally {
    setMessageSending(false);
  }
};

  return (
    <main className="mx-auto max-w-7xl p-6 md:p-8">
      <section className="mb-6 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              {roleCode === "mentor" ? "Розклад наставника" : "Розклад менті"}
            </p>

            <h1 className="text-2xl font-semibold text-foreground">
              Мій розклад
            </h1>

            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Тут відображаються всі бронювання за днями тижня. Натисніть на
              бронювання, щоб переглянути детальну інформацію.
            </p>
          </div>

          {roleCode === "mentee" && (
            <Link
              to="/mentors"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
            >
              <Search className="h-4 w-4" />
              Знайти наставника
            </Link>
          )}

          {roleCode === "mentor" && (
            <Link
              to="/mentor-availability"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
            >
              <CalendarDays className="h-4 w-4" />
              Керувати слотами
            </Link>
          )}
        </div>
      </section>

      <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Усього бронювань</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {totalCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Очікують</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Прийняті</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {confirmedCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Відмовлені</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {rejectedCount}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <p className="text-sm text-muted-foreground">Скасовані</p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {cancelledCount}
          </p>
        </div>
      </section>

      {error && (
        <div className="mb-5 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
              Таблиця розкладу по днях тижня
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Це спрощений календар: бронювання згруповані за днем тижня.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-8">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Завантаження розкладу...
            </span>
          </div>
        ) : sortedBookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="text-sm text-muted-foreground">
              У розкладі поки немає бронювань.
            </p>

            {roleCode === "mentee" && (
              <Link
                to="/mentors"
                className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Перейти до каталогу наставників
              </Link>
            )}

            {roleCode === "mentor" && (
              <Link
                to="/mentor-availability"
                className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Додати слоти доступності
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="grid min-w-[980px] grid-cols-7 gap-3">
              {weekDays.map((day) => (
                <div
                  key={day.key}
                  className="min-h-[250px] rounded-xl border border-border bg-background p-3"
                >
                  <div className="mb-3 border-b border-border pb-2">
                    <p className="text-sm font-semibold text-foreground">
                      {day.label}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {bookingsByWeekDay[day.key].length} бронювань
                    </p>
                  </div>

                  {bookingsByWeekDay[day.key].length === 0 ? (
                    <div className="rounded-lg border border-dashed border-border p-3 text-center">
                      <p className="text-xs text-muted-foreground">
                        Немає записів
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {bookingsByWeekDay[day.key].map((booking) => {
                        const session = getSessionByBookingId(booking.id);

                        return (
                          <button
                            key={booking.id}
                            type="button"
                            onClick={() => handleOpenBooking(booking)}
                            className="w-full rounded-lg border border-border bg-card p-3 text-left transition hover:bg-muted/50"
                          >
                            <div className="mb-2">
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                                <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                                {formatTime(booking.slot.startTime)}
                              </span>
                            </div>

                            <p className="line-clamp-2 text-xs font-medium text-foreground">
                              {getBookingPersonName(booking)}
                            </p>

                            <p className="mt-1 text-[11px] text-muted-foreground">
                              {formatDate(booking.slot.startTime)}
                            </p>

                            <div className="mt-2 pt-2 border-t border-border">
                              <span
                                className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] ${getStatusClassName(
                                  booking.status
                                )}`}
                              >
                                {getStatusLabel(booking.status)}
                              </span>
                            </div>

                            {booking.status === "CONFIRMED" && (
                              <span
                                className={`mt-2 inline-flex w-fit rounded-md border px-2 py-1 text-xs ${
                                  session?.status === "COMPLETED"
                                    ? "border-primary/30 bg-primary/10 text-foreground"
                                    : "border-border bg-muted/30 text-muted-foreground"
                                }`}
                              >
                                {getSessionStatusLabel(session?.status)}
                              </span>
                            )}

                            {booking.status === "CANCELLED" && (
                              <span className="mt-2 inline-flex w-fit rounded-md border border-destructive/30 bg-destructive/10 px-2 py-1 text-xs text-destructive">
                                Бронювання скасовано
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-lg">
            <div className="flex items-start justify-between gap-4 border-b border-border p-5 sticky top-0 bg-card">
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  Деталі бронювання
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Інформація про обрану консультацію.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedBooking(null);
                  setSelectedReceiverUserId(null);
                }}
                className="rounded-lg border border-border p-2 text-muted-foreground transition hover:bg-muted/50 shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-5">
              <div className="space-y-3">
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="mb-1 text-xs text-muted-foreground">
                    {roleCode === "mentee" ? "Наставник" : "Менті"}
                  </p>

                  <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <UserRound className="h-4 w-4 text-muted-foreground" />
                    {getBookingPersonName(selectedBooking)}
                  </div>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {getBookingPersonEmail(selectedBooking) || "Email не вказано"}
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="mb-1 text-xs text-muted-foreground">Дата</p>
                    <p className="text-sm font-medium text-foreground">
                      {formatDate(selectedBooking.slot.startTime)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="mb-1 text-xs text-muted-foreground">Час</p>
                    <p className="text-sm font-medium text-foreground">
                      {formatTime(selectedBooking.slot.startTime)} —{" "}
                      {formatTime(selectedBooking.slot.endTime)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="mb-2 text-xs text-muted-foreground">Статус</p>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-1 text-xs ${getStatusClassName(
                      selectedBooking.status
                    )}`}
                  >
                    {getStatusLabel(selectedBooking.status)}
                  </span>
                </div>

                {selectedBooking.status === "CONFIRMED" && (
                  <div className="rounded-xl border border-border bg-background p-4">
                    <p className="mb-1 text-xs text-muted-foreground">
                      Статус консультації
                    </p>

                    <p className="text-sm font-medium text-foreground">
                      {getSessionStatusLabel(selectedSession?.status)}
                    </p>

                    {selectedSession?.status === "COMPLETED" && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Наставник позначив консультацію як проведену.
                      </p>
                    )}
                  </div>
                )}

                {canCancelBooking(selectedBooking) && (
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(selectedBooking.id)}
                    disabled={cancelProcessingId === selectedBooking.id}
                    className="w-full rounded-lg border border-destructive/30 px-4 py-2.5 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
                  >
                    {cancelProcessingId === selectedBooking.id
                      ? "Скасування..."
                      : "Скасувати бронювання"}
                  </button>
                )}

                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="mb-1 text-xs text-muted-foreground">
                    Дата створення заявки
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    {selectedBooking.createdAt
                      ? new Date(selectedBooking.createdAt).toLocaleString(
                          "uk-UA"
                        )
                      : "Не вказано"}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="mb-1 text-xs text-muted-foreground">
                    Ідентифікатор бронювання
                  </p>
                  <p className="text-sm font-medium text-foreground">
                    #{selectedBooking.id}
                  </p>
                </div>
              </div>

              {roleCode === "mentee" && selectedBooking.status === "CONFIRMED" && (
                <div className="rounded-xl border border-border bg-background p-4">
                  <p className="mb-3 text-xs font-medium text-foreground">
                    Відгук про консультацію
                  </p>

                  {!selectedSession ? (
                    <p className="text-sm text-muted-foreground">
                      Для цього бронювання ще не знайдено запис консультації.
                    </p>
                  ) : selectedSession.review ? (
                    <div>
                      <div className="mb-2 flex items-center gap-1">
                        {Array.from({ length: selectedSession.review.rating }).map((_, index) => (
                          <Star
                            key={index}
                            className="h-4 w-4 fill-foreground text-foreground"
                          />
                        ))}
                      </div>

                      <p className="text-sm text-foreground">
                        {selectedSession.review.comment || "Коментар не додано."}
                      </p>

                      <p className="mt-2 text-xs text-muted-foreground">
                        Відгук уже залишено.
                      </p>
                    </div>
                  ) : canLeaveReview ? (
                    <form onSubmit={handleSubmitReview} className="space-y-3">
                      <div>
                        <label className="mb-2 block text-xs font-medium text-foreground">
                          Оцінка
                        </label>

                        <select
                          value={reviewRating}
                          onChange={(e) => setReviewRating(Number(e.target.value))}
                          className="h-9 w-full rounded-lg border border-border bg-card px-2 text-sm text-foreground outline-none focus:border-primary"
                        >
                          <option value={5}>5 — відмінно</option>
                          <option value={4}>4 — добре</option>
                          <option value={3}>3 — нормально</option>
                          <option value={2}>2 — погано</option>
                          <option value={1}>1 — дуже погано</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-xs font-medium text-foreground">
                          Коментар
                        </label>

                        <textarea
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Коротко опишіть..."
                          className="min-h-[80px] w-full resize-none rounded-lg border border-border bg-card px-2.5 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                        />
                      </div>

                      {reviewMessage && (
                        <p className="text-xs text-foreground">{reviewMessage}</p>
                      )}

                      <button
                        type="submit"
                        disabled={reviewLoading}
                        className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
                      >
                        {reviewLoading ? "Збереження..." : "Залишити відгук"}
                      </button>
                    </form>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                       Відгук можна залишити після того, як наставник позначить консультацію як проведену.
                    </p>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-border bg-background p-4">
                <div className="mb-3 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                  <p className="text-xs font-medium text-foreground">
                    Повідомлення
                  </p>
                </div>

                {messageError && (
                  <div className="mb-3 rounded-lg border border-destructive/20 bg-destructive/10 p-2 text-xs text-destructive">
                    {messageError}
                  </div>
                )}

                {messagesLoading ? (
                  <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                    Завантаження повідомлень...
                  </div>
                ) : conversationMessages.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                    Повідомлень ще немає.
                  </div>
                ) : (
                  <div className="mb-3 max-h-56 space-y-2 overflow-y-auto rounded-lg border border-border bg-card p-3">
                    {conversationMessages.map((message) => {
                      const isMine = message.senderUserId === user?.id;

                      return (
                        <div
                          key={message.id}
                          className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[75%] rounded-xl px-3 py-2 text-sm ${
                              isMine
                                ? "bg-foreground text-background"
                                : "bg-muted text-foreground"
                            }`}
                          >
                            <p
                              className={`mb-1 text-[11px] font-medium ${
                                isMine ? "text-background/70" : "text-muted-foreground"
                              }`}
                            >
                              {message.sender?.fullName || "Користувач"}
                            </p>

                            <p className="whitespace-pre-wrap break-words">
                              {message.text}
                            </p>

                            <p
                              className={`mt-1 text-[10px] ${
                                isMine ? "text-background/60" : "text-muted-foreground"
                              }`}
                            >
                              {new Date(message.sentAt).toLocaleString("uk-UA", {
                                day: "2-digit",
                                month: "2-digit",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="space-y-2">
                  <textarea
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Напишіть повідомлення..."
                    className="min-h-[80px] w-full resize-none rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                  />

                  <button
                    type="submit"
                    disabled={messageSending}
                    className="w-full rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
                  >
                    {messageSending ? "Надсилання..." : "Надіслати повідомлення"}
                  </button>
                </form>
              </div>
            </div>

            <div className="flex justify-end border-t border-border p-5 sticky bottom-0 bg-card">
              <button
                type="button"
                onClick={() => {
                  setSelectedBooking(null);
                  setSelectedReceiverUserId(null);
                }}
                className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
              >
                Закрити
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}