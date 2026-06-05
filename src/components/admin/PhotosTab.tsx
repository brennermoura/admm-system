import { useMemo, useState } from "react";
import { ImagePlus, Save, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldLabel, InfoHint } from "./AdminFields";
import { ImageUploadField } from "./ImageUploadField";
import type { PhotoForm } from "./types";

type PhotosTabProps = {
  photos: PhotoForm[];
  selectedPhoto?: PhotoForm;
  selectedPhotoIndex: number;
  savingKey: string;
  accessToken?: string | null;
  onAddPhoto: () => void;
  onSelectPhoto: (index: number) => void;
  onSavePhoto: (index: number) => void;
  onDeletePhoto: (index: number) => void;
  onUpdatePhoto: (index: number, patch: Partial<PhotoForm>) => void;
  onUploadError?: (message: string) => void;
};

export function PhotosTab({
  photos,
  selectedPhoto,
  selectedPhotoIndex,
  savingKey,
  accessToken,
  onAddPhoto,
  onSelectPhoto,
  onSavePhoto,
  onDeletePhoto,
  onUpdatePhoto,
  onUploadError,
}: PhotosTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredPhotos = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    const entries = photos.map((photo, index) => ({ photo, index }));

    if (!search) return entries;

    return entries.filter(({ photo }) =>
      [photo.alt_text, photo.album_label, photo.image_url]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [photos, searchTerm]);
  const featuredCount = photos.filter((photo) => photo.is_featured).length;
  const cannotFeatureSelected = Boolean(selectedPhoto && !selectedPhoto.is_featured && featuredCount >= 2);

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <div className="rounded-lg border border-slate-300 bg-slate-50 p-3 shadow-sm">
        <Button
          type="button"
          onClick={onAddPhoto}
          className="h-10 w-full rounded-md bg-blue-950 text-white hover:bg-blue-900"
        >
          <ImagePlus className="mr-2 h-4 w-4" />
          Nova foto
        </Button>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar foto"
            className="h-10 rounded-md pl-9"
          />
        </div>

        <div className="mt-3 flex items-center justify-between px-1 text-xs font-bold text-slate-500">
          <span>{photos.length} fotos</span>
          <span>{searchTerm ? `${filteredPhotos.length} encontradas` : `${featuredCount}/2 destaques`}</span>
        </div>

        <div className="mt-2 max-h-[520px] space-y-1 overflow-y-auto pr-1">
          {filteredPhotos.map(({ photo, index }) => (
            <button
              key={photo.id || `photo-${index}`}
              type="button"
              onClick={() => onSelectPhoto(index)}
              className={`flex w-full gap-3 rounded-md p-2 text-left ${
                selectedPhotoIndex === index ? "bg-blue-950 text-white" : "hover:bg-slate-200"
              }`}
            >
              <div className="h-12 w-14 shrink-0 overflow-hidden rounded bg-slate-200">
                {photo.image_url && (
                  <img src={photo.image_url} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0">
                <span className="block truncate text-sm font-bold">{photo.alt_text || "Foto"}</span>
                <span className={`text-xs ${selectedPhotoIndex === index ? "text-white/70" : "text-slate-500"}`}>
                  {photo.album_label || "Geral"}
                </span>
              </div>
            </button>
          ))}

          {!filteredPhotos.length && (
            <p className="rounded-md bg-slate-100 p-3 text-sm font-semibold text-slate-500">
              Nenhuma foto encontrada.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-300 bg-slate-50 p-5 shadow-sm">
        {selectedPhoto ? (
          <>
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-black text-blue-950">
                  {selectedPhoto.alt_text || "Foto da galeria"}
                </h2>
                <p className="text-sm text-slate-500">Edite a foto selecionada.</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={() => onSavePhoto(selectedPhotoIndex)}
                  disabled={savingKey === `photo-${selectedPhotoIndex}`}
                  className="rounded-md bg-blue-950 text-white hover:bg-blue-900"
                >
                  <Save className="mr-2 h-4 w-4" />
                  Salvar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onDeletePhoto(selectedPhotoIndex)}
                  className="rounded-md border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 [&_svg]:text-red-700"
                  aria-label="Apagar foto"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
              <div>
                <ImageUploadField
                  label="Imagem"
                  help="Carregue uma foto do computador ou cole um link. O upload compacta para WebP antes de salvar."
                  value={selectedPhoto.image_url}
                  folder="fotos"
                  accessToken={accessToken}
                  previewAlt={selectedPhoto.alt_text || "Foto"}
                  onChange={(value) => onUpdatePhoto(selectedPhotoIndex, { image_url: value })}
                  onError={onUploadError}
                />
              </div>

              <div className="grid gap-4">
                <div>
                  <FieldLabel help="Texto curto que identifica a foto no site.">
                    Legenda
                  </FieldLabel>
                  <Input
                    value={selectedPhoto.alt_text}
                    onChange={(event) => onUpdatePhoto(selectedPhotoIndex, { alt_text: event.target.value })}
                    className="rounded-md"
                  />
                </div>
                <div>
                  <FieldLabel help="Ajuda a organizar as fotos por grupo, como Cultos, Eventos ou Comunhão.">
                    Categoria
                  </FieldLabel>
                  <Input
                    value={selectedPhoto.album_label}
                    onChange={(event) => onUpdatePhoto(selectedPhotoIndex, { album_label: event.target.value })}
                    className="rounded-md"
                  />
                </div>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={selectedPhoto.is_featured}
                      disabled={cannotFeatureSelected}
                      onChange={(event) => onUpdatePhoto(selectedPhotoIndex, { is_featured: event.target.checked })}
                    />
                    Destaque
                    <InfoHint text="Fotos em destaque aparecem maiores na home. O painel permite no máximo 2 destaques para não quebrar o layout." />
                  </label>
                  {cannotFeatureSelected && (
                    <span className="text-xs font-semibold text-slate-500">
                      Remova outro destaque para marcar esta foto.
                    </span>
                  )}
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={selectedPhoto.is_home_visible}
                      onChange={(event) => onUpdatePhoto(selectedPhotoIndex, { is_home_visible: event.target.checked })}
                    />
                    Mostrar na home
                    <InfoHint text="Quando marcado, a foto pode aparecer na galeria da home. A página Galeria mostra as fotos ativas dentro do limite configurado." />
                  </label>
                </div>
              </div>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-500">Nenhuma foto cadastrada.</p>
        )}
      </div>
    </div>
  );
}
