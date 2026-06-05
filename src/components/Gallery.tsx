"use client";

import { useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { defaultAlbums } from "@/lib/siteData";
import { useGalleryPhotos, useSiteSections } from "@/hooks/useSiteContent";

const Gallery = () => {
  const { data: sections } = useSiteSections();
  const { data: photos = [] } = useGalleryPhotos();
  const section = sections.gallery;
  const albums = defaultAlbums;

  const filteredPhotos = photos
    .filter((photo) => photo.isHomeVisible)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const featuredPhotos = filteredPhotos.filter((photo) => photo.isFeatured).slice(0, 2);
  const regularPhotos = filteredPhotos.filter(
    (photo) => !featuredPhotos.some((featuredPhoto) => featuredPhoto.id === photo.id),
  );
  const homePhotos = [
    featuredPhotos[0],
    ...regularPhotos.slice(0, 4),
    featuredPhotos[1],
    ...regularPhotos.slice(4, 8),
  ].filter(Boolean);
  const featuredPhotoIds = new Set(featuredPhotos.map((photo) => photo.id));

  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(
    null,
  );

  const selectedPhoto =
    selectedPhotoIndex !== null ? homePhotos[selectedPhotoIndex] : null;

  function openPhoto(index: number) {
    setSelectedPhotoIndex(index);
  }

  function closePhoto() {
    setSelectedPhotoIndex(null);
  }

  function goToPreviousPhoto() {
    if (selectedPhotoIndex === null) return;

    const previousIndex =
      selectedPhotoIndex === 0
        ? homePhotos.length - 1
        : selectedPhotoIndex - 1;

    setSelectedPhotoIndex(previousIndex);
  }

  function goToNextPhoto() {
    if (selectedPhotoIndex === null) return;

    const nextIndex =
      selectedPhotoIndex === homePhotos.length - 1
        ? 0
        : selectedPhotoIndex + 1;

    setSelectedPhotoIndex(nextIndex);
  }

  return (
    <section id="galeria" className="pb-20 bg-gray-50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 shadow-card">
            <Images className="h-5 w-5 text-blue-950" />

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

        <div className="mb-10 hidden flex-col items-center gap-6" aria-hidden="true">
          <div className="flex flex-wrap justify-center gap-3">
            {albums.map((album) => {
              const isActive = album.id === "all";

              return (
                <button
                  key={album.id}
                  type="button"
                  disabled
                  tabIndex={-1}
                  className={`rounded-xl px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? "bg-blue-950 text-orange-300 shadow-md"
                      : "bg-white text-blue-950 border border-gray-200 hover:bg-blue-50"
                  }`}
                >
                  {album.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[240px] md:auto-rows-[260px] gap-5">
          {homePhotos.map((photo, index) => {
            const isFeatured = featuredPhotoIds.has(photo.id);

            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => openPhoto(index)}
                className={`gallery-photo-card group relative overflow-hidden rounded-3xl bg-blue-950 text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-teal-900 ${
                  isFeatured ? "sm:col-span-2 sm:row-span-2" : ""
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-950/20 to-transparent opacity-90" />

                <div className="absolute left-5 right-5 bottom-5 flex items-end justify-between gap-4">
                  <div>
                    <div className="mt-3 flex items-center gap-2 text-sm font-medium text-white">
                      <Camera className="h-4 w-4 text-orange-300" />
                      <span>{photo.alt}</span>
                    </div>
                  </div>

                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-all duration-300 group-hover:bg-orange-300 group-hover:text-blue-950">
                    <Images className="h-5 w-5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex justify-center">
          <Link to="/galeria">
            <Button className="h-12 rounded-2xl bg-blue-950 px-6 text-sm font-bold text-orange-300 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-900 hover:shadow-lg">
              Ver todas as fotos
              <Images className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        {selectedPhoto && selectedPhotoIndex !== null && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/90 px-4 py-8 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Foto ampliada da galeria"
            onClick={closePhoto}
          >
            <div
              className="relative w-full max-w-6xl overflow-hidden rounded-3xl bg-blue-950 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={closePhoto}
                className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-blue-950/80 text-white backdrop-blur-sm transition-colors hover:bg-blue-950"
                aria-label="Fechar imagem"
              >
                <X className="h-5 w-5" />
              </button>

              {homePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goToPreviousPhoto}
                    className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-blue-950/80 text-white backdrop-blur-sm transition-colors hover:bg-blue-950"
                    aria-label="Foto anterior"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>

                  <button
                    type="button"
                    onClick={goToNextPhoto}
                    className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-blue-950/80 text-white backdrop-blur-sm transition-colors hover:bg-blue-950"
                    aria-label="Próxima foto"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}

              <div className="relative h-[80vh] max-h-[760px]">
                <img
                  src={selectedPhoto.src}
                  alt={selectedPhoto.alt}
                  className="h-full w-full object-contain"
                />

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blue-950/95 to-transparent p-6 md:p-8">
                  <span className="inline-flex rounded-full bg-orange-300 px-3 py-1 text-xs font-bold text-blue-950">
                    {selectedPhoto.albumLabel}
                  </span>

                  <p className="mt-3 text-sm font-medium text-white">
                    {selectedPhoto.alt}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Gallery;
