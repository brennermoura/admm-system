type RequestMethod = "GET" | "POST" | "PATCH" | "DELETE";

type SupabaseRequestOptions = {
  method?: RequestMethod;
  body?: unknown;
  accessToken?: string | null;
  prefer?: string;
};

export type SupabaseSession = {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  token_type?: string;
  user?: {
    id: string;
    email?: string;
  };
};

export type SupabaseUser = {
  id: string;
  email?: string;
};

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";
const enableSupabase = import.meta.env.VITE_ENABLE_SUPABASE !== "false";

export const isSupabaseConfigured = Boolean(
  enableSupabase && supabaseUrl && supabaseAnonKey,
);

export function getSupabaseConfigStatus() {
  return {
    enabled: enableSupabase,
    hasUrl: Boolean(supabaseUrl),
    hasAnonKey: Boolean(supabaseAnonKey),
    isConfigured: isSupabaseConfigured,
  };
}

function assertSupabaseConfig() {
  if (!isSupabaseConfigured) {
    throw new Error(
      "Supabase não configurado. Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env.local.",
    );
  }
}

function createHeaders(accessToken?: string | null, prefer?: string) {
  assertSupabaseConfig();

  const headers: Record<string, string> = {
    apikey: supabaseAnonKey,
    Authorization: `Bearer ${accessToken || supabaseAnonKey}`,
    "Content-Type": "application/json",
  };

  if (prefer) {
    headers.Prefer = prefer;
  }

  return headers;
}

async function parseSupabaseResponse<T>(
  response: Response,
  context = "Supabase",
): Promise<T> {
  const contentType = response.headers.get("content-type") || "";
  const hasJson = contentType.includes("application/json");
  const payload = hasJson ? await response.json() : await response.text();

  if (!response.ok) {
    const details =
      typeof payload === "object" && payload !== null
        ? [
            "message" in payload ? String((payload as { message: unknown }).message) : "",
            "details" in payload ? String((payload as { details: unknown }).details) : "",
            "hint" in payload ? String((payload as { hint: unknown }).hint) : "",
          ]
            .filter(Boolean)
            .join(" ")
        : String(payload || "");

    const message = details
      ? `${context}: ${details}`
      : `${context}: erro ${response.status} ao comunicar com o Supabase.`;

    throw new Error(message);
  }

  return payload as T;
}

export async function supabaseRest<T>(
  path: string,
  options: SupabaseRequestOptions = {},
): Promise<T> {
  assertSupabaseConfig();

  const response = await fetch(`${supabaseUrl}/rest/v1/${path}`, {
    method: options.method || "GET",
    headers: createHeaders(options.accessToken, options.prefer),
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  return parseSupabaseResponse<T>(response, `${options.method || "GET"} ${path}`);
}

export async function listRows<T>(
  table: string,
  query = "select=*",
  accessToken?: string | null,
): Promise<T[]> {
  const normalizedQuery = query.startsWith("?") ? query.slice(1) : query;
  return supabaseRest<T[]>(`${table}?${normalizedQuery}`, { accessToken });
}

export async function insertRow<T>(
  table: string,
  payload: Record<string, unknown>,
  accessToken?: string | null,
): Promise<T[]> {
  return supabaseRest<T[]>(table, {
    method: "POST",
    body: payload,
    accessToken,
    prefer: "return=representation",
  });
}

export async function insertRowMinimal(
  table: string,
  payload: Record<string, unknown>,
  accessToken?: string | null,
): Promise<void> {
  await supabaseRest(table, {
    method: "POST",
    body: payload,
    accessToken,
    prefer: "return=minimal",
  });
}

export async function updateRow<T>(
  table: string,
  id: string,
  payload: Record<string, unknown>,
  accessToken?: string | null,
): Promise<T[]> {
  return supabaseRest<T[]>(`${table}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
    accessToken,
    prefer: "return=representation",
  });
}

export async function deleteRow(
  table: string,
  id: string,
  accessToken?: string | null,
): Promise<void> {
  await supabaseRest(`${table}?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    accessToken,
  });
}

function encodeStoragePath(path: string) {
  return path
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

export function getPublicStorageUrl(bucket: string, path: string) {
  assertSupabaseConfig();
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${encodeStoragePath(path)}`;
}

export async function uploadPublicFile(
  bucket: string,
  path: string,
  file: Blob,
  accessToken?: string | null,
) {
  assertSupabaseConfig();

  const response = await fetch(
    `${supabaseUrl}/storage/v1/object/${bucket}/${encodeStoragePath(path)}`,
    {
      method: "POST",
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${accessToken || supabaseAnonKey}`,
        "Content-Type": file.type || "application/octet-stream",
        "x-upsert": "true",
      },
      body: file,
    },
  );

  await parseSupabaseResponse(response, `Upload ${path}`);
  return getPublicStorageUrl(bucket, path);
}

export async function signInWithPassword(email: string, password: string) {
  assertSupabaseConfig();

  const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: supabaseAnonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return parseSupabaseResponse<SupabaseSession>(response, "Login");
}

export async function signUpWithPassword(email: string, password: string) {
  assertSupabaseConfig();

  const response = await fetch(`${supabaseUrl}/auth/v1/signup`, {
    method: "POST",
    headers: {
      apikey: supabaseAnonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  return parseSupabaseResponse<SupabaseSession>(response, "Criar acesso");
}

export async function requestPasswordReset(email: string, redirectTo?: string) {
  assertSupabaseConfig();

  const query = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : "";
  const response = await fetch(`${supabaseUrl}/auth/v1/recover${query}`, {
    method: "POST",
    headers: {
      apikey: supabaseAnonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  await parseSupabaseResponse(response, "Recuperar senha");
}

export async function updateCurrentUser(
  accessToken: string,
  payload: { email?: string; password?: string },
) {
  assertSupabaseConfig();

  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    method: "PUT",
    headers: createHeaders(accessToken),
    body: JSON.stringify(payload),
  });

  return parseSupabaseResponse<SupabaseUser>(response, "Atualizar conta");
}

export async function refreshSession(refreshToken: string) {
  assertSupabaseConfig();

  const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: {
      apikey: supabaseAnonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });

  return parseSupabaseResponse<SupabaseSession>(response, "Renovar sessão");
}

export async function signOut(accessToken: string) {
  assertSupabaseConfig();

  const response = await fetch(`${supabaseUrl}/auth/v1/logout`, {
    method: "POST",
    headers: createHeaders(accessToken),
  });

  if (!response.ok) {
    throw new Error("Não foi possível encerrar a sessão no Supabase.");
  }
}
