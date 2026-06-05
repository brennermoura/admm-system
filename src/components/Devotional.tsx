"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Feather,
  Quote,
  Sparkles,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLatestDevotional, useSiteSections } from "@/hooks/useSiteContent";

const Devotional = () => {
  const { data: sections } = useSiteSections();
  const { data: devotional } = useLatestDevotional();
  const section = sections.devotional;

  const [isOpen, setIsOpen] = useState(false);

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeModal();
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <section id="devocional" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 shadow-card">
            <BookOpen className="h-5 w-5 text-blue-950" />

            <span className="text-sm font-semibold text-blue-950">
              {section.badge_label}
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-blue-950 mb-6">
            {section.title}
          </h2>

          {section.subtitle && (
            <p className="mx-auto max-w-3xl whitespace-pre-line text-lg leading-relaxed text-muted-foreground md:text-xl">
              {section.subtitle}
            </p>
          )}
        </div>

        <article className="relative overflow-hidden rounded-[2rem] bg-blue-950 shadow-card md:rounded-[2.5rem]">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-orange-300/10" />
          <div className="absolute -right-28 -bottom-28 h-80 w-80 rounded-full bg-sky-400/10" />
          <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-orange-300/60 to-transparent" />

          <div className="relative grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative flex min-h-[420px] flex-col justify-between p-6 md:p-10 lg:p-12">
              <div>
                <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 text-orange-300 backdrop-blur-sm">
                  <Quote className="h-8 w-8" />
                </div>

                <blockquote className="max-w-xl text-2xl md:text-3xl lg:text-4xl font-bold leading-tight text-white">
                  “{devotional.verse}”
                </blockquote>

                <p className="mt-6 text-lg font-semibold text-orange-300">
                  {devotional.reference}
                </p>
              </div>

              <div className="mt-10 flex items-center gap-3 rounded-3xl bg-white/10 p-4 text-gray-100 backdrop-blur-sm">
                <Sparkles className="h-5 w-5 shrink-0 text-orange-300" />

                <p className="text-sm leading-relaxed text-gray-200">
                  Versículo base da devocional desta semana.
                </p>
              </div>
            </div>

            <div className="relative bg-white p-6 md:p-10 lg:p-12">
              <div className="absolute left-0 top-10 hidden h-[calc(100%-5rem)] w-px bg-gradient-to-b from-transparent via-orange-300/50 to-transparent lg:block" />

              <div className="mb-8 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-950 text-orange-300">
                <Feather className="h-8 w-8" />
              </div>

              <h3 className="max-w-2xl text-2xl md:text-3xl lg:text-4xl font-bold leading-tight text-blue-950">
                {devotional.title}
              </h3>

              <p className="mt-6 max-w-2xl whitespace-pre-line text-base leading-relaxed text-muted-foreground md:text-lg">
                {devotional.shortText}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={openModal}
                  className="h-12 rounded-2xl bg-blue-950 px-6 text-sm font-bold text-orange-300 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-900 hover:shadow-lg"
                >
                  Ver devocional completa
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Link to="/devocionais">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-12 rounded-2xl border-blue-950/20 px-6 text-sm font-bold text-blue-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-50 hover:text-blue-950"
                  >
                    Ver devocionais
                  </Button>
                </Link>
              </div>

              <div className="mt-10 grid gap-4 border-t border-gray-200 pt-8 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Tema
                  </p>

                  <p className="mt-1 font-bold text-blue-950">
                    {devotional.theme}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-muted-foreground">
                    Leitura
                  </p>

                  <p className="mt-1 font-bold text-blue-950">
                    {devotional.readingLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </article>

        {isOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/90 px-4 py-8 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="devotional-modal-title"
            onClick={closeModal}
          >
            <div
              className="relative flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="relative shrink-0 overflow-hidden bg-blue-950 px-6 py-8 md:px-10 md:py-12">
                <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-sky-400/10" />
                <div className="absolute -left-24 -bottom-24 h-64 w-64 rounded-full bg-orange-300/10" />

                <button
                  type="button"
                  onClick={closeModal}
                  className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  aria-label="Fechar devocional"
                >
                  <X className="h-5 w-5" />
                </button>

                <div className="relative pr-14">
                  <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-orange-300">
                    <BookOpen className="h-5 w-5" />

                    <span className="text-sm font-semibold">
                      Devocional completa
                    </span>
                  </div>

                  <h3
                    id="devotional-modal-title"
                    className="max-w-3xl text-2xl md:text-4xl font-bold leading-tight text-orange-300"
                  >
                    {devotional.title}
                  </h3>
                </div>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-8 md:px-10 md:py-10 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <div className="mb-8 rounded-3xl bg-gray-50 p-6 md:p-7">
                  <Quote className="mb-5 h-8 w-8 text-orange-400" />

                  <blockquote className="text-xl md:text-2xl font-bold leading-relaxed text-blue-950">
                    “{devotional.verse}”
                  </blockquote>

                  <p className="mt-4 font-semibold text-orange-500">
                    {devotional.reference}
                  </p>
                </div>

                <div className="space-y-5 text-base md:text-lg leading-relaxed text-muted-foreground">
                  {devotional.fullText.split("\n\n").map((paragraph, index) => (
                    <p key={`${devotional.id}-paragraph-${index}`} className="whitespace-pre-line">{paragraph}</p>
                  ))}
                </div>

                <div className="mt-9 flex justify-end">
                  <Button
                    type="button"
                    onClick={closeModal}
                    className="h-12 rounded-2xl bg-blue-950 px-6 text-sm font-bold text-orange-300 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-900 hover:shadow-lg"
                  >
                    Fechar
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Devotional;
