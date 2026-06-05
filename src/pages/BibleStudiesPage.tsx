import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Search } from "lucide-react";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Input } from "@/components/ui/input";
import { useBibleStudies, useSiteSections } from "@/hooks/useSiteContent";
import devotionalCover from "@/assets/hero-church.jpg";

function formatStudyDate(value?: string | null) {
  if (!value) return "Estudo bíblico";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

const BibleStudiesPage = () => {
  const { data: sections } = useSiteSections();
  const { data: studies = [] } = useBibleStudies();
  const [category, setCategory] = useState("todos");
  const [searchTerm, setSearchTerm] = useState("");
  const section = sections.studies;
  const coverImage = section?.image_url || studies[0]?.coverImageUrl || devotionalCover;
  const categories = useMemo(() => {
    const labels = Array.from(new Set(studies.map((study) => study.categoryLabel).filter(Boolean)));
    return ["Todos", ...labels];
  }, [studies]);
  const filteredStudies = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return studies.filter((study) => {
      const matchesCategory = category === "todos" || study.categoryLabel === category;
      const matchesSearch = !normalizedSearch ||
        [study.title, study.summary, study.categoryLabel]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [category, searchTerm, studies]);
  const featuredStudy = filteredStudies[0];
  const recentStudies = studies.slice(0, 5);

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Estudos Bíblicos"
        description="Estudos bíblicos para aprofundar a fé, compreender a Palavra de Deus e caminhar em comunhão com a AD Ministério Missionário."
        path="/estudos-biblicos"
        image="https://admm.com.br/logo.png"
        type="article"
      />

      <main className="container mx-auto max-w-7xl px-4 pb-10 md:pb-14">
        <section className="relative left-1/2 mb-12 min-h-[320px] w-screen -translate-x-1/2 overflow-hidden bg-blue-950 py-10 text-white md:min-h-[390px] md:py-12">
          {coverImage && <img src={coverImage} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/72 to-blue-950/25" />
          <div className="container relative z-10 mx-auto flex min-h-[240px] max-w-7xl flex-col px-4 md:min-h-[300px]">
            <Link to="/" className="inline-flex w-fit items-center gap-2 text-sm font-bold text-white/85 transition-colors hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Voltar para o site
            </Link>
            <div className="flex flex-1 items-end">
              <div className="max-w-3xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white/90 shadow-lg backdrop-blur">
                  <BookOpen className="h-5 w-5 text-orange-300" />
                  {section?.badge_label || "Estudos bíblicos"}
                </div>
                <h1 className="text-3xl font-bold md:text-5xl">{section?.title || "Estudos Bíblicos"}</h1>
                {section?.subtitle && (
                  <p className="mt-4 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-white/80">
                    {section.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section>
            <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative md:w-80">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Buscar estudo"
                  className="rounded-md pl-9"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1">
                {categories.map((item) => {
                  const value = item === "Todos" ? "todos" : item;
                  const isActive = value === category;

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(value)}
                      className={`shrink-0 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
                        isActive
                          ? "bg-blue-950 text-orange-300"
                          : "bg-white text-blue-950 shadow-sm hover:bg-slate-100"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {featuredStudy && (
              <Link
                to={`/estudos-biblicos/${featuredStudy.slug}`}
                className="group mb-6 grid overflow-hidden rounded-2xl bg-white shadow-card transition-all hover:-translate-y-1 hover:shadow-xl md:grid-cols-[0.9fr_1.1fr]"
              >
                <div className="min-h-[240px] bg-blue-950">
                  {featuredStudy.coverImageUrl ? (
                    <img src={featuredStudy.coverImageUrl} alt={featuredStudy.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-white/50">
                      <BookOpen className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <div className="p-6 md:p-8">
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-orange-600">
                    {featuredStudy.categoryLabel}
                  </span>
                  <h2 className="mt-4 text-2xl font-black leading-tight text-blue-950 md:text-3xl">
                    {featuredStudy.title}
                  </h2>
                  <p className="mt-4 line-clamp-3 text-base leading-7 text-slate-600">
                    {featuredStudy.summary}
                  </p>
                  <p className="mt-6 text-sm font-bold text-slate-500">
                    {formatStudyDate(featuredStudy.publishedAt)}
                  </p>
                </div>
              </Link>
            )}

            <div className="grid gap-5 md:grid-cols-2">
              {filteredStudies.slice(featuredStudy ? 1 : 0).map((study) => (
                <Link
                  key={study.id}
                  to={`/estudos-biblicos/${study.slug}`}
                  className="group overflow-hidden rounded-2xl bg-white shadow-card transition-all hover:-translate-y-1 hover:shadow-xl"
                >
                  <div className="aspect-[16/9] bg-blue-950">
                    {study.coverImageUrl ? (
                      <img src={study.coverImageUrl} alt={study.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-white/50">
                        <BookOpen className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <span className="text-xs font-black uppercase tracking-[0.14em] text-orange-500">
                      {study.categoryLabel}
                    </span>
                    <h3 className="mt-3 text-xl font-black leading-tight text-blue-950">{study.title}</h3>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{study.summary}</p>
                    <p className="mt-5 text-xs font-bold text-slate-500">{formatStudyDate(study.publishedAt)}</p>
                  </div>
                </Link>
              ))}
            </div>

            {!filteredStudies.length && (
              <p className="rounded-2xl bg-white p-8 text-center text-sm font-semibold text-muted-foreground shadow-card">
                Nenhum estudo encontrado.
              </p>
            )}
          </section>

          <aside className="lg:border-l lg:border-slate-200 lg:pl-8">
            <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-orange-500">
              Mais recentes
            </p>
            <div className="space-y-4">
              {recentStudies.map((study) => (
                <Link key={study.id} to={`/estudos-biblicos/${study.slug}`} className="block border-b border-slate-200 pb-4 last:border-b-0">
                  <span className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">{study.categoryLabel}</span>
                  <strong className="mt-2 block text-sm leading-snug text-blue-950">{study.title}</strong>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BibleStudiesPage;
