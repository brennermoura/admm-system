import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Camera, ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useGalleryPhotos, useSiteSections } from "@/hooks/useSiteContent";

const galleryLimit = 20;

const GalleryPage = () => {
  const { data: sections } = useSiteSections();
  const { data: photos = [] } = useGalleryPhotos();
  const section = sections.gallery;
  const visiblePhotos = photos
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, galleryLimit);
  const coverImage = section.image_url || visiblePhotos[0]?.src;
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const selectedPhoto =
    selectedPhotoIndex !== null ? visiblePhotos[selectedPhotoIndex] : null;

  function closePhoto() {
    setSelectedPhotoIndex(null);
  }

  function goToPreviousPhoto() {
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex(selectedPhotoIndex === 0 ? visiblePhotos.length - 1 : selectedPhotoIndex - 1);
  }

  function goToNextPhoto() {
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex(selectedPhotoIndex === visiblePhotos.length - 1 ? 0 : selectedPhotoIndex + 1);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title="Galeria de Fotos"
        description="Veja momentos dos cultos, eventos e encontros da nossa comunidade de fé na Assembleia de Deus Ministério Missionário."
        path="/galeria"
        image="https://admm.com.br/logo.png"
      />
      <main className="container mx-auto max-w-7xl px-4 pb-10 md:pb-14">
        <section className="relative left-1/2 mb-12 min-h-[300px] w-screen -translate-x-1/2 overflow-hidden bg-blue-950 py-10 text-white md:min-h-[380px] md:py-12">
          {coverImage && (
            <img
              src={coverImage}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-950/95 via-blue-950/70 to-blue-950/20" />
          <div className="container relative z-10 mx-auto flex min-h-[220px] max-w-7xl flex-col px-4 md:min-h-[290px]">
            <Link to="/" className="inline-flex w-fit items-center gap-2 text-sm font-bold text-white/85 transition-colors hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Voltar para o site
            </Link>
            <div className="flex flex-1 items-end">
              <div className="max-w-3xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white/90 shadow-lg backdrop-blur">
                  <Images className="h-5 w-5 text-orange-300" />
                  {section.badge_label}
                </div>
                <h1 className="text-3xl font-bold md:text-5xl">Galeria de Fotos</h1>
                {section.subtitle && (
                  <p className="mt-4 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-white/80">
                    {section.subtitle}
                  </p>
                )}
                <p className="mt-6 text-sm font-bold text-orange-300">
                  {visiblePhotos.length}/{galleryLimit} fotos
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visiblePhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelectedPhotoIndex(index)}
              className="gallery-photo-card group relative aspect-[4/3] overflow-hidden rounded-3xl bg-blue-950 text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-teal-900"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-blue-950/95 via-blue-950/20 to-transparent opacity-90" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <Camera className="h-4 w-4 text-orange-300" />
                  <span>{photo.alt}</span>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-all duration-300 group-hover:bg-orange-300 group-hover:text-blue-950">
                  <Images className="h-5 w-5" />
                </span>
              </div>
            </button>
          ))}
        </div>

        {!visiblePhotos.length && (
          <p className="rounded-3xl bg-white p-8 text-center text-sm font-semibold text-muted-foreground shadow-card">
            Nenhuma foto disponivel no momento.
          </p>
        )}
      </main>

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

            {visiblePhotos.length > 1 && (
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
              <img src={selectedPhoto.src} alt={selectedPhoto.alt} className="h-full w-full object-contain" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-blue-950/95 to-transparent p-6 md:p-8">
                <span className="inline-flex rounded-full bg-orange-300 px-3 py-1 text-xs font-bold text-blue-950">
                  {selectedPhoto.albumLabel}
                </span>
                <p className="mt-3 text-sm font-medium text-white">{selectedPhoto.alt}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default GalleryPage;
