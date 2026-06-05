import { ChangeEvent, useRef, useState } from "react";
import { ImagePlus, Link as LinkIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadCompressedImage } from "@/lib/imageUpload";
import { FieldLabel } from "./AdminFields";

type ImageUploadFieldProps = {
  label: string;
  help?: string;
  value: string;
  folder: string;
  accessToken?: string | null;
  previewAlt?: string;
  onChange: (value: string) => void;
  onError?: (message: string) => void;
};

export function ImageUploadField({
  label,
  help,
  value,
  folder,
  accessToken,
  previewAlt = "Imagem",
  onChange,
  onError,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    setIsUploading(true);

    try {
      const imageUrl = await uploadCompressedImage(file, {
        accessToken,
        folder,
      });
      onChange(imageUrl);
    } catch (error) {
      onError?.(
        error instanceof Error
          ? error.message
          : "Não foi possível enviar a imagem.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <FieldLabel help={help}>{label}</FieldLabel>

      <div className="overflow-hidden rounded-md bg-slate-200">
        {value ? (
          <img src={value} alt={previewAlt} className="h-52 w-full object-cover" />
        ) : (
          <div className="flex h-52 items-center justify-center text-sm font-semibold text-slate-500">
            Sem imagem
          </div>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-[auto_1fr]">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="h-10 rounded-md bg-blue-950 text-white hover:bg-blue-900"
        >
          {isUploading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="mr-2 h-4 w-4" />
          )}
          {isUploading ? "Enviando..." : "Carregar"}
        </Button>
        <div className="relative">
          <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Cole o link ou carregue uma imagem"
            className="h-10 rounded-md pl-9"
          />
        </div>
      </div>
      <p className="text-xs font-semibold text-slate-500">
        Até 3MB por arquivo. Uploads são compactados para WebP antes de salvar.
      </p>
    </div>
  );
}
