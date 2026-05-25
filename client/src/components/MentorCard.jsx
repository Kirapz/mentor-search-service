import { Link } from "react-router-dom";
import { Star, ArrowRight } from "lucide-react";

export default function MentorCard({ mentor }) {
  return (
    <article className="flex gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted/30">
        <span className="text-[10px] font-medium text-muted-foreground">
          Фото
        </span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {mentor.fullName}
            </h2>
            <p className="text-sm text-muted-foreground">
              {mentor.specialization}
            </p>
          </div>

          <span className="shrink-0 text-sm font-semibold text-foreground">
            {mentor.hourlyRate} грн/год
          </span>
        </div>

        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
          {mentor.description}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {mentor.skills && mentor.skills.length > 0 && mentor.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
            >
              {skill}
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
            <span className="text-sm font-medium text-foreground">
              {mentor.rating || 0}
            </span>
            <span className="text-xs text-muted-foreground">
              ({mentor.reviewsCount || 0} відгуків)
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
  );
}