import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Star,
  Briefcase,
  GraduationCap,
  Tag,
  Clock,
  CalendarDays,
  MessageSquare,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { getMentorById } from "@/api/mentorApi";
import { createBooking } from "@/api/bookingApi";
import { useAuth } from "@/context/AuthContext";

export default function MentorProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingSlotId, setBookingSlotId] = useState(null);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");

  const loadMentor = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getMentorById(id);
      setMentor(data.mentor);
    } catch (err) {
      setError(err.message || "Не вдалося завантажити профіль наставника.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMentor();
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl p-6 md:p-8">
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border bg-card p-8">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Завантаження профілю наставника...
          </span>
        </div>
      </main>
    );
  }

  if (error || !mentor) {
    return (
      <main className="mx-auto max-w-3xl p-8 text-center">
        <h1 className="text-2xl font-semibold text-foreground">
          Профіль наставника не знайдено
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "Спробуйте повернутися до каталогу."}
        </p>
        <Link
          to="/mentors"
          className="mt-4 inline-flex text-sm font-medium text-primary underline"
        >
          Повернутися до каталогу
        </Link>
      </main>
    );
  }

  const handleBookSlot = async (slotId) => {
  if (!user) {
    setError("Щоб забронювати консультацію, потрібно увійти в акаунт.");
    return;
  }

  if (user?.role?.code !== "mentee") {
    setBookingError("Бронювання доступне лише для менті.");
    return;
  }

  const confirmed = window.confirm("Забронювати цей слот?");

  if (!confirmed) return;

  setBookingError("");
  setBookingMessage("");
  setBookingSlotId(slotId);

  try {
    await createBooking(slotId);

    setBookingMessage("Заявку на бронювання створено. Очікуйте підтвердження наставника.");

    setMentor((current) => ({
      ...current,
      availabilitySlots: current.availabilitySlots.filter(
        (slot) => slot.id !== slotId
      ),
    }));
  } catch (err) {
    setBookingError(err.message || "Не вдалося створити бронювання.");
  } finally {
    setBookingSlotId(null);
  }
};

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-8">
      <div className="mb-6">
        <Link
          to="/mentors"
          className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Повернутися до каталогу наставників
        </Link>
      </div>

      <section className="mb-5 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-6 md:flex-row">
          <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-2xl border-2 border-dashed border-border bg-muted/30">
            <div className="text-center">
              <div className="mx-auto mb-1 h-10 w-10 rounded-full bg-muted" />
              <span className="text-[10px] text-muted-foreground">Фото</span>
            </div>
          </div>

          <div className="flex-1">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-foreground">
                  {mentor.user?.fullName || "Наставник"}
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                  {mentor.categories?.[0] || "Категорію ще не вказано"}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-foreground text-foreground" />
                    <span className="text-sm font-semibold">
                      {Number(mentor.averageRating || 0).toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({mentor.reviews?.length || 0} відгуків)
                    </span>
                  </div>

                  <span className="text-muted-foreground">•</span>

                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Briefcase className="h-4 w-4" />
                    <span className="text-xs">
                      {mentor.experience || "Досвід ще не описано"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-left lg:text-right">
                <span className="text-2xl font-semibold text-foreground">
                  {mentor.hourlyRate || 0} грн
                </span>
                <span className="text-sm text-muted-foreground"> / год</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to={`/booking?mentor=${mentor.id}`}
                className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
              >
                <CalendarDays className="h-4 w-4" />
                Забронювати сесію
              </Link>

              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted/50"
              >
                <MessageSquare className="h-4 w-4" />
                Написати повідомлення
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-foreground">
              Про наставника
            </h2>

            <p className="text-sm leading-relaxed text-muted-foreground">
              {mentor.description || "Опис профілю наставника ще не додано."}
            </p>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wide text-foreground">
              Досвід та освіта
            </h2>

            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-dashed border-border">
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground">
                    Досвід
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {mentor.experience || "Досвід ще не вказано"}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-dashed border-border">
                  <GraduationCap className="h-4 w-4 text-muted-foreground" />
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground">
                    Освіта
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {mentor.education || "Освіту ще не вказано"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wide text-foreground">
              Навички
            </h2>

            {mentor.skills?.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {mentor.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/30 px-3 py-1.5 text-xs text-muted-foreground"
                  >
                    <Tag className="h-3 w-3" />
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Навички ще не додано.
              </p>
            )}
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-wide text-foreground">
              Відгуки
            </h2>

            {mentor.reviews?.length > 0 ? (
              <div className="space-y-4">
                {mentor.reviews.map((review) => (
                  <article
                    key={review.id}
                    className="border-b border-border pb-4 last:border-0 last:pb-0"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-muted">
                          <span className="text-[10px] font-medium text-muted-foreground">
                            {review.menteeProfile?.user?.fullName?.[0] || "К"}
                          </span>
                        </div>

                        <div>
                          <span className="text-sm font-medium text-foreground">
                            {review.menteeProfile?.user?.fullName || "Анонім"}
                          </span>
                          <p className="text-xs text-muted-foreground">
                            {review.menteeProfile?.user?.email || ""}
                          </p>
                        </div>

                        <div className="flex gap-0.5">
                          {Array.from({ length: review.rating }).map(
                            (_, index) => (
                              <Star
                                key={index}
                                className="h-3 w-3 fill-foreground text-foreground"
                              />
                            )
                          )}
                        </div>
                      </div>

                      <span className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString("uk-UA")}
                      </span>
                    </div>

                    <p className="mt-2 pl-0 text-sm text-muted-foreground sm:pl-9">
                      {review.comment || "Коментар не додано."}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Відгуків ще немає.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          <section className="rounded-xl border border-border bg-card p-5">
  <h2 className="mb-4 text-xs font-semibold uppercase tracking-wide text-foreground">
    <Clock className="mr-1 inline h-4 w-4" />
    Доступні слоти
  </h2>

  {bookingMessage && (
    <div className="mb-4 rounded-xl border border-primary/20 bg-primary/10 p-3 text-sm text-foreground">
      {bookingMessage}
    </div>
  )}

  {bookingError && (
    <div className="mb-4 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
      {bookingError}
    </div>
  )}

  {mentor.availabilitySlots?.length > 0 ? (
    <div className="space-y-2">
      {mentor.availabilitySlots.map((slot) => (
        <div
          key={slot.id}
          className="rounded-lg border border-border px-3 py-3"
        >
          <div className="flex items-start gap-2 text-sm text-muted-foreground">
            <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium text-foreground">
                {new Date(slot.startTime).toLocaleDateString("uk-UA")}
              </p>
              <p>
                {new Date(slot.startTime).toLocaleTimeString("uk-UA", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
                {" — "}
                {new Date(slot.endTime).toLocaleTimeString("uk-UA", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleBookSlot(slot.id)}
            disabled={bookingSlotId === slot.id || user?.role?.code !== "mentee"}
            className="mt-3 w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
          >
            {bookingSlotId === slot.id
              ? "Бронювання..."
              : user?.role?.code === "mentee"
              ? "Забронювати"
              : "Доступно для менті"}
          </button>
        </div>
      ))}
    </div>
  ) : (
    <p className="text-sm text-muted-foreground">
      Доступні слоти ще не додані або всі слоти вже заброньовані.
    </p>
  )}
</section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-foreground">
              Коротка статистика
            </h2>

            <div className="space-y-3">
              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Рейтинг</span>
                <span className="font-medium text-foreground">
                  {Number(mentor.averageRating || 0).toFixed(1)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Відгуки</span>
                <span className="font-medium text-foreground">
                  {mentor.reviews?.length || 0}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-sm">
                <span className="text-muted-foreground">Статус</span>
                <span className="font-medium text-foreground">
                  {mentor.verificationStatus}
                </span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}