import { useMemo, useState } from "react";
import { Filter, Search, X } from "lucide-react";
import { StudyCard } from "@/components/studies/StudyCard";
import { StudiesCover } from "@/components/studies/StudiesCover";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBibleStudies, useSiteSections } from "@/hooks/useSiteContent";
import { getStudyCover, sortStudiesByPublishDate } from "@/lib/bibleStudies";

const ALL_CATEGORIES_VALUE = "todos";

const BibleStudiesPage = () => {
  const { data: sections } = useSiteSections();
  const { data: studies = [] } = useBibleStudies();

  const [category, setCategory] = useState(ALL_CATEGORIES_VALUE);
  const [searchTerm, setSearchTerm] = useState("");

  const section = sections.studies;

  const sortedStudies = useMemo(
    () => sortStudiesByPublishDate(studies),
    [studies],
  );

  const categories = useMemo(() => {
    const labels = Array.from(
      new Set(
        sortedStudies
          .map((study) => study.categoryLabel)
          .filter(Boolean),
      ),
    );

    return [
      {
        label: "Todos",
        value: ALL_CATEGORIES_VALUE,
        count: sortedStudies.length,
      },
      ...labels.map((label) => ({
        label,
        value: label,
        count: sortedStudies.filter(
          (study) => study.categoryLabel === label,
        ).length,
      })),
    ];
  }, [sortedStudies]);

  const filteredStudies = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return sortedStudies.filter((study) => {
      const matchesCategory =
        category === ALL_CATEGORIES_VALUE || study.categoryLabel === category;

      const searchableContent = [
        study.title,
        study.summary,
        study.categoryLabel,
        study.authorName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        normalizedSearch.length === 0 ||
        searchableContent.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [category, searchTerm, sortedStudies]);

  const heroImage =
    section?.image_url || getStudyCover(filteredStudies[0]?.coverImageUrl);

  const hasActiveFilters =
    category !== ALL_CATEGORIES_VALUE || searchTerm.trim().length > 0;

  function clearFilters() {
    setCategory(ALL_CATEGORIES_VALUE);
    setSearchTerm("");
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-gray-50">
      <SEO
        title="Estudos Bíblicos"
        description="Estudos bíblicos para aprofundar a fé, compreender a Palavra de Deus e caminhar em comunhão com a AD Ministério Missionário."
        path="/estudos-biblicos"
        image="https://admm.com.br/logo.png"
        type="article"
      />

      <main className="container mx-auto max-w-7xl px-4 pb-10 md:pb-14">
        <StudiesCover
          backLabel="Voltar para o site"
          backTo="/"
          badgeLabel={section?.badge_label || "Aprofunde a Palavra"}
          imageUrl={heroImage}
          subtitle={section?.subtitle}
          title={section?.title || "Estudos Bíblicos"}
        />

        <section aria-label="Filtros dos estudos bíblicos" className="mb-8">
          <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm md:flex-row md:items-center">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

              <Input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Buscar estudos..."
                className="h-11 rounded-xl border-0 bg-transparent pl-11 pr-10 text-sm font-semibold text-blue-950 shadow-none placeholder:text-slate-400 focus-visible:ring-0"
              />

              {searchTerm.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-blue-950"
                  aria-label="Limpar busca"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="hidden h-7 w-px bg-slate-200 md:block" />

            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-11 rounded-xl border-0 bg-slate-50 px-3 text-sm font-bold text-blue-950 shadow-none focus:ring-0 md:w-[300px]">
                <span className="flex min-w-0 items-center gap-2">
                  <Filter className="h-4 w-4 shrink-0 text-orange-500" />
                  <SelectValue placeholder="Categoria" />
                </span>
              </SelectTrigger>

              <SelectContent className="rounded-xl border-slate-200">
                {categories.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value}
                    className="rounded-lg text-sm font-semibold"
                  >
                    {item.label} ({item.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="flex h-11 items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 text-xs font-bold text-slate-500 md:justify-end">
              <span className="whitespace-nowrap">
                {filteredStudies.length}{" "}
                {filteredStudies.length === 1 ? "estudo" : "estudos"}
              </span>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="whitespace-nowrap rounded-lg px-2 py-1 font-black text-blue-950 transition hover:bg-white"
                >
                  Limpar
                </button>
              )}
            </div>
          </div>
        </section>

        {filteredStudies.length > 0 ? (
          <section
            aria-label="Lista de estudos bíblicos"
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredStudies.map((study) => (
              <StudyCard key={study.id} study={study} />
            ))}
          </section>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm font-semibold text-slate-500 shadow-sm">
            Nenhum estudo encontrado.
          </p>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default BibleStudiesPage;
