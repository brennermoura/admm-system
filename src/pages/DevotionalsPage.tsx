import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CalendarDays } from "lucide-react";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useDevotionals, useSiteSections } from "@/hooks/useSiteContent";
import devotionalCover from "@/assets/hero-church.jpg";

function formatDevotionalDate(value?: string | null) {
  if (!value) return "Devocional";

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

const DevotionalsPage = () => {
  const { data: sections } = useSiteSections();
  const { data: devotionals = [] } = useDevotionals();
  const [selectedDevotionalId, setSelectedDevotionalId] = useState<string | null>(null);
  const section = sections.devotional;
  const latestDevotionals = devotionals.slice(0, 5);
  const coverImage = section.image_url || devotionalCover;
  const selectedDevotional =
    latestDevotionals.find((devotional) => devotional.id === selectedDevotionalId) ||
    latestDevotionals[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Devocionais"
        description="Leia mensagens devocionais e reflexões bíblicas para fortalecer sua fé e caminhar conosco em comunhão."
        path="/devocionais"
        image="https://admm.com.br/logo.png"
        type="article"
      />
      <main className="container mx-auto max-w-7xl px-4 pb-10 md:pb-14">
        <section className="relative left-1/2 mb-12 min-h-[300px] w-screen -translate-x-1/2 overflow-hidden bg-blue-950 py-10 text-white md:min-h-[360px] md:py-12">
          <img
            src={coverImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/72 to-blue-950/25" />
          <div className="container relative z-10 mx-auto flex min-h-[220px] max-w-7xl flex-col px-4 md:min-h-[270px]">
            <Link to="/" className="inline-flex w-fit items-center gap-2 text-sm font-bold text-white/85 transition-colors hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Voltar para o site
            </Link>
            <div className="flex flex-1 items-end">
              <div className="max-w-3xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white/90 shadow-lg backdrop-blur">
                  <CalendarDays className="h-5 w-5 text-orange-300" />
                  {section.badge_label}
                </div>
                <h1 className="text-3xl font-bold md:text-5xl">Devocionais</h1>
                {section.subtitle && (
                  <p className="mt-4 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-white/80">
                    {section.subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {selectedDevotional ? (
          <div className="grid gap-8 md:grid-cols-[190px_minmax(0,1fr)] md:gap-10 lg:grid-cols-[210px_minmax(0,1fr)]">
            <nav aria-label="Devocionais recentes" className="md:pt-1">
              <p className="mb-4 text-xs font-black uppercase tracking-[0.18em] text-orange-500">
                Últimas
              </p>

              <div className="space-y-1">
                {latestDevotionals.map((devotional, index) => {
                  const isActive = devotional.id === selectedDevotional.id;

                  return (
                    <button
                      key={devotional.id}
                      type="button"
                      onClick={() => setSelectedDevotionalId(devotional.id)}
                      className={`w-full border-l-2 py-3 pl-3 pr-2 text-left transition-colors ${
                        isActive
                          ? "border-orange-400 text-blue-950"
                          : "border-transparent text-slate-500 hover:border-slate-300 hover:text-blue-950"
                      }`}
                    >
                      <span className="block text-sm font-black leading-snug">{devotional.title}</span>
                      <span className="mt-1 block text-xs font-semibold">
                        {index === 0 ? "Mais recente" : formatDevotionalDate(devotional.published_at)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>

            <article className="md:border-l md:border-slate-200 md:pl-10 lg:pl-12">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-semibold text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-blue-950" />
                  {formatDevotionalDate(selectedDevotional.published_at)}
                </span>
                <span className="font-bold text-blue-950">{selectedDevotional.reference}</span>
                {selectedDevotional.theme && <span>{selectedDevotional.theme}</span>}
              </div>

              <h2 className="mt-5 text-2xl font-black leading-tight text-blue-950 md:text-4xl">
                {selectedDevotional.title}
              </h2>
              <blockquote className="mt-6 border-l-4 border-orange-300 pl-5 text-base font-bold leading-relaxed text-blue-950/80 md:text-lg">
                “{selectedDevotional.verse}”
              </blockquote>
              <div className="mt-8 space-y-5 text-base leading-8 text-muted-foreground">
                {selectedDevotional.fullText.split("\n\n").map((paragraph, index) => (
                  <p key={`${selectedDevotional.id}-paragraph-${index}`} className="whitespace-pre-line">{paragraph}</p>
                ))}
              </div>
            </article>
          </div>
        ) : (
          <p className="text-base font-semibold text-muted-foreground">
            Nenhuma devocional disponível no momento.
          </p>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default DevotionalsPage;
