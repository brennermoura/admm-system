import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays } from "lucide-react";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useBibleStudies } from "@/hooks/useSiteContent";
import { renderStudyContent } from "@/lib/richText";

function formatStudyDate(value?: string | null) {
  if (!value) return "Estudo bíblico";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

const BibleStudyArticlePage = () => {
  const { slug } = useParams();
  const { data: studies = [] } = useBibleStudies();
  const study = studies.find((item) => item.slug === slug) || studies[0];
  const relatedStudies = studies.filter((item) => item.id !== study?.id).slice(0, 4);

  if (!study) {
    return (
      <div className="min-h-screen bg-gray-50">
        <main className="container mx-auto max-w-4xl px-4 py-12">
          <Link to="/estudos-biblicos" className="inline-flex items-center gap-2 text-sm font-bold text-blue-950">
            <ArrowLeft className="h-4 w-4" />
            Voltar para estudos
          </Link>
          <p className="mt-8 rounded-2xl bg-white p-8 text-center font-semibold text-slate-500 shadow-card">
            Estudo não encontrado.
          </p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title={study.title}
        description={study.summary}
        path={`/estudos-biblicos/${study.slug}`}
        image={study.coverImageUrl || "https://admm.com.br/logo.png"}
        type="article"
      />
      <main>
        <section className="relative overflow-hidden bg-blue-950 px-4 py-10 text-white md:py-14">
          {study.coverImageUrl && <img src={study.coverImageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/78 to-blue-950/35" />
          <div className="relative z-10 mx-auto max-w-5xl">
            <Link to="/estudos-biblicos" className="inline-flex items-center gap-2 text-sm font-bold text-white/85 transition-colors hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Voltar para estudos
            </Link>
            <div className="mt-16 max-w-3xl">
              <span className="rounded-full bg-orange-300 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-blue-950">
                {study.categoryLabel}
              </span>
              <h1 className="mt-5 text-3xl font-black leading-tight md:text-5xl">{study.title}</h1>
              <p className="mt-5 text-lg leading-8 text-white/80">{study.summary}</p>
              <p className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-white/70">
                <CalendarDays className="h-4 w-4 text-orange-300" />
                {formatStudyDate(study.publishedAt)}
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_260px]">
          <article className="min-w-0 bg-gray-50">
            <div className="space-y-5 text-base">
              {renderStudyContent(study.content)}
            </div>
          </article>

          <aside className="lg:border-l lg:border-slate-200 lg:pl-8">
            <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-orange-500">
              Continue lendo
            </p>
            <div className="space-y-4">
              {relatedStudies.map((item) => (
                <Link key={item.id} to={`/estudos-biblicos/${item.slug}`} className="block border-b border-slate-200 pb-4 last:border-b-0">
                  <span className="text-xs font-black uppercase tracking-[0.12em] text-slate-400">{item.categoryLabel}</span>
                  <strong className="mt-2 block text-sm leading-snug text-blue-950">{item.title}</strong>
                </Link>
              ))}
            </div>
          </aside>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BibleStudyArticlePage;
