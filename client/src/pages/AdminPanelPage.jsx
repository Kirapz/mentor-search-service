import { useEffect, useState } from "react";
import {
  ShieldCheck,
  UserCheck,
  Check,
  X,
  Eye,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import {
  getPendingMentorProfiles,
  approveMentorProfile,
  rejectMentorProfile,
  getAllComplaints,
  updateComplaintStatus,
} from "@/api/adminApi";

export default function AdminPanelPage() {
  const [pendingMentorProfiles, setPendingMentorProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [complaints, setComplaints] = useState([]);
  const [loadingComplaints, setLoadingComplaints] = useState(true);
  const [complaintProcessingId, setComplaintProcessingId] = useState(null);
  

  const loadPendingProfiles = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getPendingMentorProfiles();
      setPendingMentorProfiles(data.profiles || []);
    } catch (err) {
      setError(err.message || "Не вдалося завантажити дані.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPendingProfiles();
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
  setLoadingComplaints(true);

  try {
    const data = await getAllComplaints();
    setComplaints(data.complaints || []);
  } catch (err) {
    setError(err.message || "Не вдалося завантажити скарги.");
  } finally {
    setLoadingComplaints(false);
  }
  };

  const handleApprove = async (profileId) => {
    setActionLoadingId(profileId);
    setError("");
    setMessage("");

    try {
      await approveMentorProfile(profileId);

      setPendingMentorProfiles((profiles) =>
        profiles.filter((profile) => profile.id !== profileId)
      );

      setMessage("Профіль наставника схвалено.");
    } catch (err) {
      setError(err.message || "Не вдалося схвалити профіль.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (profileId) => {
    const reason = window.prompt(
      "Вкажіть причину відхилення профілю наставника:",
      "Профіль потребує уточнення інформації."
    );

    if (reason === null) {
      return;
    }

    setActionLoadingId(profileId);
    setError("");
    setMessage("");

    try {
      await rejectMentorProfile(profileId, reason);

      setPendingMentorProfiles((profiles) =>
        profiles.filter((profile) => profile.id !== profileId)
      );

      setMessage("Профіль наставника відхилено.");
    } catch (err) {
      setError(err.message || "Не вдалося відхилити профіль.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUpdateComplaintStatus = async (complaintId, status) => {
  setComplaintProcessingId(complaintId);
  setError("");
  setMessage("");

  try {
    await updateComplaintStatus(complaintId, status);

    setMessage("Статус скарги оновлено.");
    await loadComplaints();
  } catch (err) {
    setError(err.message || "Не вдалося оновити статус скарги.");
  } finally {
    setComplaintProcessingId(null);
  }
  };

  const getComplaintStatusLabel = (status) => {
  if (status === "OPEN") return "Відкрита";
  if (status === "IN_REVIEW") return "На розгляді";
  if (status === "RESOLVED") return "Вирішена";
  if (status === "REJECTED") return "Відхилена";
  return status || "Невідомо";
};

const getComplaintStatusClassName = (status) => {
  if (status === "RESOLVED") {
    return "border-primary/30 bg-primary/10 text-foreground";
  }

  if (status === "REJECTED") {
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }

  if (status === "IN_REVIEW") {
    return "border-border bg-muted/40 text-foreground";
  }

  return "border-border bg-muted/30 text-muted-foreground";
};

const totalComplaintsCount = complaints.length;

const openComplaintsCount = complaints.filter(
  (complaint) => complaint.status === "OPEN"
).length;

const inReviewComplaintsCount = complaints.filter(
  (complaint) => complaint.status === "IN_REVIEW"
).length;

const resolvedComplaintsCount = complaints.filter(
  (complaint) => complaint.status === "RESOLVED"
).length;

const rejectedComplaintsCount = complaints.filter(
  (complaint) => complaint.status === "REJECTED"
).length;

const mentorProfilesCount = pendingMentorProfiles.length;

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-8">
      <section className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-foreground">
            <ShieldCheck className="h-6 w-6" />
            Адміністративна панель
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Модерація профілів наставників і контроль службових дій системи
          </p>
        </div>

        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
  <div className="rounded-xl border border-border bg-card p-5">
    <p className="text-sm text-muted-foreground">Наставники на модерації</p>
    <p className="mt-2 text-2xl font-semibold text-foreground">
      {mentorProfilesCount}
    </p>
  </div>

  <div className="rounded-xl border border-border bg-card p-5">
    <p className="text-sm text-muted-foreground">Усього скарг</p>
    <p className="mt-2 text-2xl font-semibold text-foreground">
      {totalComplaintsCount}
    </p>
  </div>

  <div className="rounded-xl border border-border bg-card p-5">
    <p className="text-sm text-muted-foreground">Відкриті скарги</p>
    <p className="mt-2 text-2xl font-semibold text-foreground">
      {openComplaintsCount}
    </p>
  </div>

  <div className="rounded-xl border border-border bg-card p-5">
    <p className="text-sm text-muted-foreground">На розгляді</p>
    <p className="mt-2 text-2xl font-semibold text-foreground">
      {inReviewComplaintsCount}
    </p>
  </div>

  <div className="rounded-xl border border-border bg-card p-5">
    <p className="text-sm text-muted-foreground">Вирішені</p>
    <p className="mt-2 text-2xl font-semibold text-foreground">
      {resolvedComplaintsCount}
    </p>
  </div>

  <div className="rounded-xl border border-border bg-card p-5">
    <p className="text-sm text-muted-foreground">Відхилені</p>
    <p className="mt-2 text-2xl font-semibold text-foreground">
      {rejectedComplaintsCount}
    </p>
  </div>
</section>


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

      <section className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-foreground">
            <UserCheck className="h-4 w-4" />
            Профілі наставників на модерації
          </h2>

          <button
            type="button"
            onClick={loadPendingProfiles}
            className="w-fit rounded-md border border-border px-3 py-1.5 text-[11px] text-muted-foreground transition hover:bg-muted/50"
          >
            Оновити список
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-8">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Завантаження профілів...
            </span>
          </div>
        ) : pendingMentorProfiles.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
            Профілі наставників для модерації відсутні.
          </p>
        ) : (
          <div className="space-y-2.5">
            {pendingMentorProfiles.map((profile) => (
              <article
                key={profile.id}
                className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30">
                  <span className="text-xs font-medium text-muted-foreground">
                    {profile.user?.fullName?.[0] || "N"}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      {profile.user?.fullName || "Без імені"}
                    </span>

                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                      Наставник
                    </span>

                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                      {profile.verificationStatus}
                    </span>
                  </div>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {profile.user?.email || "email не вказано"}
                  </p>

                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Подано:{" "}
                    {profile.createdAt
                      ? new Date(profile.createdAt).toLocaleString("uk-UA")
                      : "невідомо"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground transition hover:bg-muted/50"
                  >
                    <Eye className="h-3 w-3" />
                    Переглянути
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApprove(profile.id)}
                    disabled={actionLoadingId === profile.id}
                    className="flex items-center gap-1 rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-medium text-primary-foreground disabled:opacity-60"
                  >
                    {actionLoadingId === profile.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Check className="h-3 w-3" />
                    )}
                    Схвалити
                  </button>

                  <button
                    type="button"
                    onClick={() => handleReject(profile.id)}
                    disabled={actionLoadingId === profile.id}
                    className="flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-[11px] text-muted-foreground transition hover:bg-muted/50 disabled:opacity-60"
                  >
                    {actionLoadingId === profile.id ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <X className="h-3 w-3" />
                    )}
                    Відхилити
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        <section className="mt-6 rounded-xl border border-border bg-card p-5">
  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        Скарги користувачів
      </h2>

      <p className="mt-1 text-xs text-muted-foreground">
        Адміністратор може переглядати скарги та змінювати їх статус.
      </p>
    </div>

    <span className="rounded-full border border-border bg-muted/30 px-3 py-1 text-xs text-muted-foreground">
      {complaints.length} скарг
    </span>
  </div>

  {loadingComplaints ? (
    <div className="flex items-center justify-center rounded-xl border border-dashed border-border p-8">
      <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
      <span className="text-sm text-muted-foreground">
        Завантаження скарг...
      </span>
    </div>
  ) : complaints.length === 0 ? (
    <div className="rounded-xl border border-dashed border-border p-8 text-center">
      <p className="text-sm text-muted-foreground">
        Скарг поки немає.
      </p>
    </div>
  ) : (
    <div className="space-y-3">
      {complaints.map((complaint) => (
        <article
          key={complaint.id}
          className="rounded-xl border border-border bg-background p-4"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-foreground">
                  #{complaint.id}
                </span>

                <span
                  className={`rounded-full border px-2.5 py-1 text-xs ${getComplaintStatusClassName(
                    complaint.status
                  )}`}
                >
                  {getComplaintStatusLabel(complaint.status)}
                </span>
              </div>

              <p className="text-sm font-medium text-foreground">
                {complaint.reason || "Причину не вказано"}
              </p>

              <p className="mt-2 text-sm text-muted-foreground">
                {complaint.description || "Опис відсутній."}
              </p>

              <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                <p>
                  Автор ID:{" "}
                  <span className="font-medium text-foreground">
                    {complaint.authorUserId || "невідомо"}
                  </span>
                </p>

                <p>
                  Користувач, на якого скарга:{" "}
                  <span className="font-medium text-foreground">
                    {complaint.reportedUserId || "не вказано"}
                  </span>
                </p>

                <p>
                  Створено:{" "}
                  <span className="font-medium text-foreground">
                    {complaint.createdAt
                      ? new Date(complaint.createdAt).toLocaleString("uk-UA")
                      : "не вказано"}
                  </span>
                </p>

                <p>
                  Оновлено:{" "}
                  <span className="font-medium text-foreground">
                    {complaint.updatedAt
                      ? new Date(complaint.updatedAt).toLocaleString("uk-UA")
                      : "не вказано"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={() =>
                  handleUpdateComplaintStatus(complaint.id, "IN_REVIEW")
                }
                disabled={
                  complaintProcessingId === complaint.id ||
                  complaint.status === "IN_REVIEW"
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {complaintProcessingId === complaint.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                На розгляд
              </button>

              <button
                type="button"
                onClick={() =>
                  handleUpdateComplaintStatus(complaint.id, "RESOLVED")
                }
                disabled={
                  complaintProcessingId === complaint.id ||
                  complaint.status === "RESOLVED"
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                Вирішити
              </button>

              <button
                type="button"
                onClick={() =>
                  handleUpdateComplaintStatus(complaint.id, "REJECTED")
                }
                disabled={
                  complaintProcessingId === complaint.id ||
                  complaint.status === "REJECTED"
                }
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Відхилити
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )}
</section>

      </section>
    </main>
  );
}