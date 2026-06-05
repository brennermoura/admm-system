const maxUploadBytes = 3 * 1024 * 1024;
const maxUploadMegabytes = maxUploadBytes / 1024 / 1024;

type UploadImageOptions = {
  accessToken?: string | null;
  folder: string;
  maxSize?: number;
  quality?: number;
  maxFileSize?: number;
};

function slugifyFileName(value: string) {
  const baseName = value.replace(/\.[^.]+$/, "");

  return (
    baseName
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "imagem"
  );
}

async function uploadToServer(
  file: Blob,
  folder: string,
  originalName: string,
  accessToken?: string | null,
) {
  const response = await fetch("/api/upload.php", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken || ""}`,
      "Content-Type": "image/webp",
      "x-upload-folder": folder,
      "x-upload-name": originalName.replace(/\.[^.]+$/, ""),
    },
    body: file,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error || "Não foi possível salvar a imagem.");
  }

  return String(payload.url || "");
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Não foi possível ler a imagem."));
    };
    image.src = url;
  });
}

function canvasToWebp(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Não foi possível compactar a imagem."));
          return;
        }

        resolve(blob);
      },
      "image/webp",
      quality,
    );
  });
}

export async function compressImageToWebp(file: File, maxSize = 1800, quality = 0.82) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Selecione um arquivo de imagem.");
  }

  const image = await loadImage(file);
  const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Não foi possível preparar a imagem.");
  }

  canvas.width = width;
  canvas.height = height;
  context.drawImage(image, 0, 0, width, height);

  return canvasToWebp(canvas, quality);
}

export async function uploadCompressedImage(file: File, options: UploadImageOptions) {
  const maxFileSize = options.maxFileSize || maxUploadBytes;

  if (file.size > maxFileSize) {
    throw new Error(`A imagem precisa ter até ${maxUploadMegabytes}MB antes do upload.`);
  }

  const compressedImage = await compressImageToWebp(
    file,
    options.maxSize,
    options.quality,
  );

  if (compressedImage.size > maxFileSize) {
    throw new Error(`A imagem compactada ainda passou de ${maxUploadMegabytes}MB. Tente uma foto menor.`);
  }

  const safeFolder = options.folder.replace(/(^\/|\/$)/g, "") || "imagens";

  return uploadToServer(
    compressedImage,
    safeFolder,
    slugifyFileName(file.name),
    options.accessToken,
  );
}
