import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Star,
  ChevronDown,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { getApprovedMentors } from "@/api/mentorApi";

const categories = [
  "Усі категорії",
  "Data Science",
  "UX/UI дизайн",
  "Backend-розробка",
  "Кар’єрне консультування",
  "Управління проєктами",
  "Mobile-розробка",
];

export default function MentorCatalogPage() {
  const [mentors, setMentors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Усі категорії");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMentors = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getApprovedMentors();
      setMentors(data.mentors || []);
    } catch (err) {
      setError(err.message || "Не вдалося завантажити наставників.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMentors();
  }, []);

  const filteredMentors = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return mentors.filter((mentor) => {
      const mentorCategories = mentor.categories || [];
      const mentorSkills = mentor.skills || [];

      const matchesCategory =
        selectedCategory === "Усі категорії" ||
        mentorCategories.includes(selectedCategory);

      const searchableText = [
        mentor.user?.fullName,
        mentor.user?.email,
        mentor.description,
        mentor.experience,
        mentor.education,
        ...mentorSkills,
        ...mentorCategories,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [mentors, searchTerm, selectedCategory]);

  return (
    <main className="mx-auto max-w-6xl p-6 md:p-8">
      <section className="mb-6">
        <h1 className="text-2xl font-semibold text-foreground">
          Каталог наставників
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Шукайте наставників за напрямом, навичками та коротким описом профілю
        </p>
      </section>

      <section className="mb-5 flex flex-col gap-3 md:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Пошук за ім’ям, навичкою або темою..."
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>

        <button
          type="button"
          onClick={loadMentors}
          className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-3 text-sm text-muted-foreground transition hover:bg-muted/50"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Оновити
        </button>
      </section>

      <section className="mb-6 flex flex-wrap items-center gap-2">
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="appearance-none rounded-full border border-border bg-card py-2 pl-4 pr-9 text-sm text-muted-foreground outline-none transition hover:bg-muted/30"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>

        <div className="rounded-full border border-dashed border-border px-4 py-2">
          <span className="text-sm text-muted-foreground">
            Знайдено: {filteredMentors.length}
          </span>
        </div>
      </section>

      {error && (
        <section className="mb-5 rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
          {error}
        </section>
      )}

      {loading ? (
        <section className="flex items-center justify-center rounded-xl border border-dashed border-border bg-card p-8">
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Завантаження наставників...
          </span>
        </section>
      ) : filteredMentors.length === 0 ? (
        <section className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-base font-medium text-foreground">
            Наставників не знайдено
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            У каталозі відображаються лише профілі, схвалені адміністратором.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 lg:grid-cols-2">
          {filteredMentors.map((mentor) => (
            <article
              key={mentor.id}
              className="flex gap-4 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30">
                <span className="text-[10px] font-medium text-muted-foreground">
                  Фото
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      {mentor.user?.fullName || "Наставник"}
                    </h2>

                    <p className="text-sm text-muted-foreground">
                      {mentor.categories?.[0] || "Категорію ще не вказано"}
                    </p>

                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {mentor.user?.email || "Email не вказано"}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-semibold text-foreground">
                    {mentor.hourlyRate || 0} грн/год
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                  {mentor.description || "Опис профілю наставника ще не додано."}
                </p>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {mentor.skills?.length > 0 ? (
                    mentor.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                      Навички ще не додано
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
                    <span className="text-sm font-medium text-foreground">
                      {Number(mentor.averageRating || 0).toFixed(1)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({mentor.reviews?.length || 0} відгуків)
                    </span>
                  </div>

                  <Link
                    to={`/mentors/${mentor.id}`}
                    className="flex items-center gap-1 text-sm font-medium text-foreground underline underline-offset-4"
                  >
                    Переглянути профіль
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}