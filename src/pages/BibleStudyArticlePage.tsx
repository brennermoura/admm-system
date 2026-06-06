import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, UserRound } from "lucide-react";
import { ArticleShareActions } from "@/components/studies/ArticleShareActions";
import { StudyCard } from "@/components/studies/StudyCard";
import { StudiesCover } from "@/components/studies/StudiesCover";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useBibleStudies } from "@/hooks/useSiteContent";
import {
  formatStudyDate,
  getStudyCover,
  getStudySeoImage,
  sortStudiesByPublishDate,
} from "@/lib/bibleStudies";
import { renderStudyContent } from "@/lib/richText";

const BibleStudyArticlePage = () => {
  const { slug } = useParams();
  const { data: studies = [] } = useBibleStudies();

  const study = studies.find((item) => item.slug === slug);

  const relatedStudies = sortStudiesByPublishDate(studies)
    .filter((item) => item.id !== study?.id)
    .slice(0, 5);

  if (!study) {
    return (
      <div className="min-h-screen overflow-x-clip bg-gray-50">
        <main className="container mx-auto max-w-7xl px-4 py-12">
          <Link
            to="/estudos-biblicos"
            className="inline-flex items-center gap-2 text-sm font-bold text-blue-950"
          >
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

  const coverImage = getStudyCover(study.coverImageUrl);
  const articleUrl = `https://admm.com.br/estudos-biblicos/${study.slug}`;

  return (
    <div className="min-h-screen overflow-x-clip bg-gray-50">
      <SEO
        title={study.title}
        description={study.summary}
        path={`/estudos-biblicos/${study.slug}`}
        image={getStudySeoImage(study.coverImageUrl)}
        type="article"
      />

      <main className="container mx-auto max-w-7xl px-4 pb-10 md:pb-14">
        <StudiesCover
          backLabel="Voltar para estudos"
          backTo="/estudos-biblicos"
          badgeLabel={study.categoryLabel}
          breadcrumbs={[
            { label: "Início", to: "/" },
            { label: "Estudos Bíblicos", to: "/estudos-biblicos" },
            { label: study.title },
          ]}
          imageUrl={coverImage}
          title={study.title}
        />

        <section className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
          {!!relatedStudies.length && (
            <aside className="order-2 lg:sticky lg:top-6 lg:order-1 lg:self-start">
              <div className="mb-4 lg:shrink-0">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-orange-500">
                  Continue lendo
                </p>

                <h2 className="mt-2 text-xl font-black tracking-[-0.03em] text-blue-950">
                  Estudos relacionados
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:max-h-[calc(100vh-8rem)] lg:grid-cols-1 lg:overflow-y-auto lg:pr-2 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {relatedStudies.map((item) => (
                  <StudyCard key={item.id} study={item} />
                ))}
              </div>
            </aside>
          )}

          <article className="order-1 min-w-0 max-w-4xl lg:order-2">
            <div className="mb-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold text-slate-500">
              <span className="inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-blue-950" />
                <time dateTime={study.publishedAt}>
                  {formatStudyDate(study.publishedAt)}
                </time>
              </span>

              {study.authorName && (
                <span className="inline-flex items-center gap-2">
                  <UserRound className="h-4 w-4 text-blue-950" />
                  {study.authorName}
                </span>
              )}
            </div>

            <div className="space-y-6 break-words text-base">
              {renderStudyContent(study.content)}
            </div>

            <ArticleShareActions
              summary={study.summary}
              title={study.title}
              url={articleUrl}
            />
          </article>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BibleStudyArticlePage;
