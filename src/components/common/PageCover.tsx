import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, ChevronRight } from "lucide-react";

export type PageCoverBreadcrumbItem = {
  label: string;
  to?: string;
};

type PageCoverProps = {
  backLabel: string;
  backTo: string;
  badgeLabel: string;
  breadcrumbs?: PageCoverBreadcrumbItem[];
  imageUrl: string;
  subtitle?: string | null;
  title: string;
};

export function PageCover({
  backLabel,
  backTo,
  badgeLabel,
  breadcrumbs,
  imageUrl,
  subtitle,
  title,
}: PageCoverProps) {
  return (
    <section className="relative left-1/2 mb-14 w-screen -translate-x-1/2 overflow-hidden bg-blue-950 text-white">
      <div className="absolute inset-0">
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          loading="eager"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-blue-950/62" />

        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(23,37,84,0.98)_0%,rgba(23,37,84,0.88)_34%,rgba(23,37,84,0.58)_62%,rgba(23,37,84,0.18)_100%)]" />

        <div className="absolute inset-x-0 bottom-0 h-px bg-white/10" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-[360px] flex-col py-7 md:min-h-[420px] md:py-8">
          <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link
              to={backTo}
              className="group inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/75 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-300/80 focus-visible:ring-offset-2 focus-visible:ring-offset-blue-950"
            >
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
              {backLabel}
            </Link>

            {!!breadcrumbs?.length && (
              <nav
                aria-label="Caminho da página"
                className="flex min-w-0 max-w-full items-center gap-2 overflow-hidden text-xs font-bold text-white/58 lg:max-w-[52%]"
              >
                {breadcrumbs.map((item, index) => {
                  const isLast = index === breadcrumbs.length - 1;

                  return (
                    <span
                      key={`${item.label}-${index}`}
                      className="flex min-w-0 items-center gap-2"
                    >
                      {item.to && !isLast ? (
                        <Link
                          to={item.to}
                          className="shrink-0 transition hover:text-white"
                        >
                          {item.label}
                        </Link>
                      ) : (
                        <span className="truncate text-white/72">
                          {item.label}
                        </span>
                      )}

                      {!isLast && (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-white/35" />
                      )}
                    </span>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="flex flex-1 items-end pb-8 md:pb-12">
            <div className="max-w-3xl">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10">
                  <BookOpen className="h-4 w-4 text-orange-300" />
                </span>

                <span className="text-xs font-bold uppercase tracking-[0.24em] text-white/72">
                  {badgeLabel}
                </span>
              </div>

              <h1 className="max-w-4xl text-5xl font-black leading-[0.95] tracking-[-0.045em] text-white sm:text-6xl md:text-7xl">
                {title}
              </h1>

              {subtitle && (
                <p className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-8 text-white/78 md:text-xl md:leading-9">
                  {subtitle}
                </p>
              )}

              <div className="mt-8 h-px w-24 bg-orange-300/70" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
