import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  Loader2,
  Search,
  UserRound,
  MessageSquare,
} from "lucide-react";
import { getMyBookingsAsMentee } from "@/api/bookingApi";
import { getMessageContacts } from "@/api/messageApi";
import { useAuth } from "@/context/AuthContext";

export default function MenteeDashboardPage() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [error, setError] = useState("");
  const [messageContacts, setMessageContacts] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(true);
  const [messagesError, setMessagesError] = useState("");

  const loadBookings = async () => {
    setLoadingBookings(true);
    setError("");

    try {
      const data = await getMyBookingsAsMentee();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || "Не вдалося завантажити бронювання.");
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    const loadMessages = async () => {
      setMessagesLoading(true);
      setMessagesError("");

      try {
        const data = await getMessageContacts();
        setMessageContacts(data.contacts || []);
      } catch (err) {
        setMessagesError(err.message || "Не вдалося завантажити повідомлення.");
      } finally {
        setMessagesLoading(false);
      }
    };

    loadMessages();
  }, []);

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
    if (status === "CONFIRMED") return "Прийнято";
    if (status === "REJECTED") return "Відмовлено";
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

  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const aTime = new Date(a.slot?.startTime || a.createdAt).getTime();
      const bTime = new Date(b.slot?.startTime || b.createdAt).getTime();

      return bTime - aTime;
    });
  }, [bookings]);

  const latestBookings = sortedBookings.slice(0, 3);

  const totalCount = bookings.length;

  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length;

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "CONFIRMED"
  ).length;

  const nextConfirmedBooking = useMemo(() => {
    const now = Date.now();

    return bookings
      .filter(
        (booking) =>
          booking.status === "CONFIRMED" &&
          booking.slot?.startTime &&
          new Date(booking.slot.startTime).getTime() >= now
      )
      .sort(
        (a, b) =>
          new Date(a.slot.startTime).getTime() -
          new Date(b.slot.startTime).getTime()
      )[0];
  }, [bookings]);

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-8">
      <section className="mb-6 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="mb-2 text-sm text-muted-foreground">
              Кабінет менті
            </p>

            <h1 className="text-2xl font-semibold text-foreground">
              {user?.fullName || "Користувач"}
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              {user?.email}
              {user?.phone ? ` · ${user.phone}` : ""}
            </p>

            <p className="mt-3 max-w-2xl text-sm text-muted-foreground">
              Тут показано короткий огляд ваших заявок. Повний календар
              бронювань доступний у розділі “Мій розклад”.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
            <Link
              to="/mentors"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
            >
              <Search className="h-4 w-4" />
              Знайти наставника
            </Link>

            <Link
              to="/booking"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted/50"
            >
              <CalendarDays className="h-4 w-4" />
              Мій розклад
            </Link>
          </div>
        </div>
      </section>

      <section className="mb-6 grid gap-4 sm:grid-cols-3">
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
      </section>

      {error && (
        <div className="mb-5 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </div>
      )}

      <section className="mb-6 rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Найближча підтверджена консультація
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Відображається найближче бронювання зі статусом “Прийнято”.
            </p>
          </div>

          <Link
            to="/booking"
            className="text-sm font-medium text-primary underline"
          >
            Перейти до розкладу
          </Link>
        </div>

        {loadingBookings ? (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-8">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Завантаження даних...
            </span>
          </div>
        ) : !nextConfirmedBooking ? (
          <div className="rounded-xl border border-dashed border-border p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Найближчої підтвердженої консультації поки немає.
            </p>
          </div>
        ) : (
          <article className="rounded-xl border border-border bg-background p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <UserRound className="h-4 w-4 text-muted-foreground" />
                  {nextConfirmedBooking.mentorProfile?.user?.fullName ||
                    "Наставник"}
                </div>

                <p className="mt-1 text-xs text-muted-foreground">
                  {nextConfirmedBooking.mentorProfile?.user?.email ||
                    "Email не вказано"}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-4 w-4" />
                    {formatDate(nextConfirmedBooking.slot.startTime)}
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {formatTime(nextConfirmedBooking.slot.startTime)} —{" "}
                    {formatTime(nextConfirmedBooking.slot.endTime)}
                  </span>
                </div>
              </div>

              <span
                className={`w-fit rounded-full border px-2.5 py-1 text-xs ${getStatusClassName(
                  nextConfirmedBooking.status
                )}`}
              >
                {getStatusLabel(nextConfirmedBooking.status)}
              </span>
            </div>
          </article>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Останні бронювання
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Показано до трьох останніх заявок. Детальна інформація доступна в
                розкладі.
              </p>
            </div>

            <Link
              to="/booking"
              className="text-sm font-medium text-primary underline"
            >
              Переглянути всі
            </Link>
          </div>

        {loadingBookings ? (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-8">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Завантаження бронювань...
            </span>
          </div>
        ) : latestBookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="text-sm text-muted-foreground">
              У вас ще немає бронювань.
            </p>

            <Link
              to="/mentors"
              className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground"
            >
              Перейти до каталогу наставників
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {latestBookings.map((booking) => (
              <article
                key={booking.id}
                className="rounded-xl border border-border bg-background p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <UserRound className="h-4 w-4 text-muted-foreground" />
                      {booking.mentorProfile?.user?.fullName || "Наставник"}
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {booking.mentorProfile?.user?.email || "Email не вказано"}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <CalendarDays className="h-4 w-4" />
                        {booking.slot?.startTime
                          ? formatDate(booking.slot.startTime)
                          : "Дата не вказана"}
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {booking.slot?.startTime && booking.slot?.endTime
                          ? `${formatTime(
                              booking.slot.startTime
                            )} — ${formatTime(booking.slot.endTime)}`
                          : "Час не вказано"}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`w-fit rounded-full border px-2.5 py-1 text-xs ${getStatusClassName(
                      booking.status
                    )}`}
                  >
                    {getStatusLabel(booking.status)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <MessageSquare className="h-4 w-4" />
              Останні повідомлення
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Показано до трьох останніх розмов.
            </p>
          </div>

          <Link
            to="/booking"
            className="text-sm font-medium text-primary underline"
          >
            Усі розмови
          </Link>
        </div>

        {messagesError && (
          <div className="mb-4 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
            {messagesError}
          </div>
        )}

        {messagesLoading ? (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-8">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Завантаження повідомлень...
            </span>
          </div>
        ) : messageContacts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-8 text-center">
            <p className="text-sm text-muted-foreground">
              У вас ще немає повідомлень.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messageContacts.slice(0, 3).map((contact) => (
              <article
                key={contact.id}
                className="rounded-xl border border-border bg-background p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-foreground">
                      {contact.fullName || "Користувач"}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {contact.email || "Email не вказано"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Контакт для розмови
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
    </main>
  );
}