import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";
import type { BibleStudyData } from "@/lib/siteData";
import { formatStudyDate, getStudyCover } from "@/lib/bibleStudies";

type StudyCardProps = {
  study: BibleStudyData;
};

export function StudyCard({ study }: StudyCardProps) {
  return (
    <Link
      to={`/estudos-biblicos/${study.slug}`}
      aria-label={`Ler estudo: ${study.title}`}
      className="group block overflow-hidden rounded-xl bg-blue-950 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-950/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-950/30 focus-visible:ring-offset-2"
    >
      <article className="relative aspect-[16/11] min-h-[230px] overflow-hidden">
        <img
          src={getStudyCover(study.coverImageUrl)}
          alt={study.title}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-blue-950/30" />

        <div className="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/78 to-blue-950/10" />

        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4">
          <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-white backdrop-blur-md">
            {study.categoryLabel}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white/75">
            <CalendarDays className="h-3.5 w-3.5 text-orange-300" />
            <time dateTime={study.publishedAt}>
              {formatStudyDate(study.publishedAt)}
            </time>
          </div>

          <h3 className="line-clamp-2 text-xl font-black leading-tight tracking-[-0.025em] text-white">
            {study.title}
          </h3>

          <div className="mt-5 inline-flex items-center gap-2 text-sm font-black text-white">
            Ler estudo
            <ArrowRight className="h-4 w-4 text-orange-300 transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </div>
      </article>
    </Link>
  );
}
