import { createServer } from "node:http";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { readFileSync } from "node:fs";

const maxBytes = 3 * 1024 * 1024;
const port = Number(process.env.UPLOAD_PORT || 8787);
const uploadDir = resolve(process.env.UPLOAD_DIR || "public/upload");

function loadLocalEnv() {
  try {
    const content = readFileSync(".env.local", "utf8");

    content.split(/\r?\n/).forEach((line) => {
      if (!line || line.trim().startsWith("#") || !line.includes("=")) return;
      const index = line.indexOf("=");
      const key = line.slice(0, index).trim();
      const value = line.slice(index + 1).trim();

      if (!process.env[key]) {
        process.env[key] = value;
      }
    });
  } catch {
    // Production can provide env vars directly.
  }
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json",
  });
  response.end(JSON.stringify(payload));
}

function sanitizeSegment(value, fallback) {
  return (
    String(value || fallback)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, "") || fallback
  );
}

function readRequestBody(request) {
  return new Promise((resolveBody, reject) => {
    const chunks = [];
    let total = 0;

    request.on("data", (chunk) => {
      total += chunk.length;

      if (total > maxBytes) {
        request.destroy();
        reject(new Error("A imagem precisa ter até 3MB."));
        return;
      }

      chunks.push(chunk);
    });

    request.on("end", () => resolveBody(Buffer.concat(chunks)));
    request.on("error", reject);
  });
}

async function validateSupabaseToken(accessToken) {
  const supabaseUrl = (process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "").replace(/\/$/, "");
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || "";

  if (!supabaseUrl || !anonKey) {
    throw new Error("Supabase não configurado no servidor de upload.");
  }

  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Sessão inválida para upload.");
  }
}

loadLocalEnv();

const server = createServer(async (request, response) => {
  if (request.method !== "POST" || request.url?.split("?")[0] !== "/api/upload") {
    sendJson(response, 404, { error: "Rota não encontrada." });
    return;
  }

  try {
    const authHeader = request.headers.authorization || "";
    const accessToken = authHeader.replace(/^Bearer\s+/i, "").trim();

    if (!accessToken) {
      sendJson(response, 401, { error: "Login necessário para enviar imagem." });
      return;
    }

    await validateSupabaseToken(accessToken);

    if (!String(request.headers["content-type"] || "").includes("image/webp")) {
      sendJson(response, 415, { error: "Envie a imagem já compactada em WebP." });
      return;
    }

    const body = await readRequestBody(request);
    const folder = sanitizeSegment(request.headers["x-upload-folder"], "imagens");
    const name = sanitizeSegment(request.headers["x-upload-name"], "imagem");
    const fileName = `${Date.now()}-${name}.webp`;
    const targetDir = join(uploadDir, folder);
    const targetPath = join(targetDir, fileName);

    await mkdir(targetDir, { recursive: true });
    await writeFile(targetPath, body, { flag: "wx" });

    sendJson(response, 201, {
      url: `/upload/${folder}/${fileName}`,
    });
  } catch (error) {
    sendJson(response, 400, {
      error: error instanceof Error ? error.message : "Não foi possível salvar a imagem.",
    });
  }
});

server.listen(port, () => {
  console.log(`Upload server on http://localhost:${port}`);
  console.log(`Saving files in ${uploadDir}`);
});
