import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CalendarDays, LibraryBig } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBibleStudies, useSiteSections } from "@/hooks/useSiteContent";
import { formatStudyDate, getStudyCover, sortStudiesByPublishDate } from "@/lib/bibleStudies";

const StudiesHomeSection = () => {
  const { data: sections } = useSiteSections();
  const { data: studies = [] } = useBibleStudies();
  const section = sections.studies;
  const latestStudy = sortStudiesByPublishDate(studies)[0];

  if (!latestStudy) return null;

  return (
    <section id="estudos" className="bg-gray-50 py-20">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="mb-16 text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 shadow-card">
            <LibraryBig className="h-5 w-5 text-blue-950" />
            <span className="text-sm font-semibold text-blue-950">
              {section?.badge_label || "Aprofunde a Palavra"}
            </span>
          </div>

          <h2 className="mb-6 text-3xl font-bold text-blue-950 md:text-4xl lg:text-5xl">
            {section?.title || "Estudos Bíblicos"}
          </h2>

          {section?.subtitle && (
            <p className="mx-auto max-w-3xl whitespace-pre-line text-lg leading-relaxed text-muted-foreground md:text-xl">
              {section.subtitle}
            </p>
          )}
        </div>

        <article className="grid overflow-hidden rounded-[2rem] bg-blue-950 shadow-card md:rounded-[2.5rem] lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative min-h-[280px] bg-blue-950 md:min-h-[360px]">
            <img
              src={getStudyCover(latestStudy.coverImageUrl)}
              alt={latestStudy.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-950/85 via-blue-950/20 to-transparent" />
            <span className="absolute bottom-6 left-6 rounded-full bg-orange-300 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-blue-950">
              {latestStudy.categoryLabel}
            </span>
          </div>

          <div className="relative bg-white p-6 md:p-10 lg:p-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-blue-950 px-4 py-2 text-sm font-bold text-orange-300">
                <BookOpen className="h-4 w-4" />
                {latestStudy.categoryLabel}
              </span>
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-500">
                <CalendarDays className="h-4 w-4 text-blue-950" />
                {formatStudyDate(latestStudy.publishedAt)}
              </span>
            </div>

            <h3 className="max-w-2xl text-2xl font-bold leading-tight text-blue-950 md:text-3xl lg:text-4xl">
              {latestStudy.title}
            </h3>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              {latestStudy.summary}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/estudos-biblicos/${latestStudy.slug}`}>
                <Button className="h-12 rounded-2xl bg-blue-950 px-6 text-sm font-bold text-orange-300 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-900 hover:shadow-lg">
                  Ler estudo
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </article>

        <div className="mt-10 flex justify-center">
          <Link to="/estudos-biblicos">
            <Button
              variant="outline"
              className="h-12 rounded-2xl border-blue-950/20 bg-white px-6 text-sm font-bold text-blue-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-50 hover:text-blue-950 hover:shadow-lg"
            >
              Ver todos os estudos
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default StudiesHomeSection;
