import { FormEvent, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, LogOut, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldLabel } from "@/components/admin/AdminFields";
import { AccountTab } from "@/components/admin/AccountTab";
import { BibleStudiesTab } from "@/components/admin/BibleStudiesTab";
import { editableSections, tabs, weekdays } from "@/components/admin/constants";
import { DevotionalTab } from "@/components/admin/DevotionalTab";
import { PhotosTab } from "@/components/admin/PhotosTab";
import { PrayersTab } from "@/components/admin/PrayersTab";
import { SchedulesTab } from "@/components/admin/SchedulesTab";
import { TextsTab } from "@/components/admin/TextsTab";
import type {
  AdminTab,
  BibleStudyForm,
  DevotionalForm,
  EditableSectionKey,
  PhotoForm,
  PrayerForm,
  RowData,
  ScheduleForm,
  SectionForm,
} from "@/components/admin/types";
import { siteContentQueryKeys } from "@/hooks/useSiteContent";
import { inviteAdmin } from "@/lib/adminInvite";
import { defaultSections } from "@/lib/siteData";
import {
  deleteRow,
  getSupabaseConfigStatus,
  insertRow,
  listRows,
  refreshSession,
  requestPasswordReset,
  signInWithPassword,
  signOut,
  signUpWithPassword,
  SupabaseSession,
  updateRow,
  updateCurrentUser,
} from "@/lib/supabase";

const storageKey = "admm-admin-session";
const activityStorageKey = "admm-admin-last-activity";
const idleTimeoutMs = 20 * 60 * 1000;

const emptyDevotional: DevotionalForm = {
  label: "Devocional da Semana",
  title: "",
  verse: "",
  reference: "",
  short_text: "",
  full_text: "",
  theme: "",
  reading_label: "Reflexão breve",
  is_active: true,
  published_at: "",
};

const emptyBibleStudy: BibleStudyForm = {
  title: "",
  slug: "",
  category_label: "Fundamentos da Fé",
  summary: "",
  content: "",
  cover_image_url: "",
  author_name: "AD Ministério Missionário",
  is_featured: false,
  is_active: true,
  published_at: "",
  sort_order: 0,
};

function getStoredSession() {
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as SupabaseSession;
  } catch {
    window.localStorage.removeItem(storageKey);
    return null;
  }
}

function saveStoredSession(session: SupabaseSession | null) {
  if (!session) {
    window.localStorage.removeItem(storageKey);
    return;
  }

  window.localStorage.setItem(storageKey, JSON.stringify(session));
}

function saveLastActivity() {
  window.localStorage.setItem(activityStorageKey, String(Date.now()));
}

function getLastActivity() {
  const value = Number(window.localStorage.getItem(activityStorageKey));
  return Number.isFinite(value) && value > 0 ? value : Date.now();
}

function removeLastActivity() {
  window.localStorage.removeItem(activityStorageKey);
}

function getSessionFromUrlHash() {
  const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : "";
  const params = new URLSearchParams(hash);
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");

  if (!accessToken || !refreshToken) return null;

  const expiresIn = Number(params.get("expires_in") || 3600);
  const session: SupabaseSession = {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_at: Math.floor(Date.now() / 1000) + (Number.isFinite(expiresIn) ? expiresIn : 3600),
    token_type: params.get("token_type") || "bearer",
  };

  return {
    session,
    isRecovery: params.get("type") === "recovery",
  };
}

function getInitialAdminState() {
  const urlSession = getSessionFromUrlHash();
  const queryTab = new URLSearchParams(window.location.search).get("tab");
  const requestedTab: AdminTab = queryTab === "account" ? "account" : "texts";

  if (urlSession) {
    saveStoredSession(urlSession.session);
    saveLastActivity();
    window.history.replaceState(null, document.title, `${window.location.pathname}${window.location.search}`);

    return {
      session: urlSession.session,
      activeTab: urlSession.isRecovery ? "account" as AdminTab : "texts" as AdminTab,
      message: urlSession.isRecovery ? "Sessão de recuperação aberta. Defina uma nova senha." : "",
    };
  }

  return {
    session: getStoredSession(),
    activeTab: requestedTab,
    message: "",
  };
}

function isSessionExpiredError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : String(error || "").toLowerCase();

  return (
	    message.includes("jwt expired") ||
	    message.includes("invalid jwt") ||
	    message.includes("invalid claim") ||
	    message.includes("auth session missing") ||
	    (message.includes("session") && message.includes("expired"))
	  );
}

function toText(value: unknown) {
  return value === null || value === undefined ? "" : String(value);
}

function toNumber(value: unknown, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function emptyToNull(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function slugify(value: string) {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "geral"
  );
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function parseDateRule(label: string) {
  const normalized = normalizeText(label);
  const weekday =
    weekdays.find((day) => normalized.includes(normalizeText(day.label)))?.value ?? 0;

  let weekOfMonth = 0;
  let hasSpecificWeek = false;

  if (/\b1\b|1o|1º|primeir/.test(normalized)) {
    weekOfMonth = 1;
    hasSpecificWeek = true;
  }
  if (/\b2\b|2o|2º/.test(normalized)) {
    weekOfMonth = 2;
    hasSpecificWeek = true;
  }
  if (/\b3\b|3o|3º|terceir/.test(normalized)) {
    weekOfMonth = 3;
    hasSpecificWeek = true;
  }
  if (/\b4\b|4o|4º/.test(normalized)) {
    weekOfMonth = 4;
    hasSpecificWeek = true;
  }
  if (/\b5\b|5o|5º/.test(normalized)) {
    weekOfMonth = 5;
    hasSpecificWeek = true;
  }
  if (normalized.includes("ultim")) {
    weekOfMonth = -1;
    hasSpecificWeek = true;
  }
  if (!hasSpecificWeek && (normalized.includes("todo") || normalized.includes("toda"))) {
    weekOfMonth = 0;
  }

  return { weekday, week_of_month: weekOfMonth };
}

function normalizeTimeValue(value: string) {
  const match = value.match(/(\d{1,2})(?::|h)?(\d{2})?/i);
  if (!match) return "";

  const hour = match[1].padStart(2, "0");
  const minute = (match[2] || "00").padStart(2, "0");
  return `${hour}:${minute}`;
}

function parseTimeRule(label: string) {
  const matches = label.match(/\d{1,2}(?::|h)?\d{0,2}/gi) || [];
  return {
    start_time: normalizeTimeValue(matches[0] || ""),
    end_time: normalizeTimeValue(matches[1] || ""),
  };
}

function formatDateRule(weekday: number, weekOfMonth: number) {
  const day = weekdays.find((item) => item.value === weekday) || weekdays[0];

  if (weekOfMonth === 0) return day.everyLabel;
  if (weekOfMonth === -1) return `Último ${day.label}`;

  return `${weekOfMonth}º ${day.label}`;
}

function formatTimeRule(startTime: string, endTime: string) {
  const format = (value: string) => value.replace(":00", "h").replace(":", "h");

  if (startTime && endTime) return `${format(startTime)} - ${format(endTime)}`;
  if (startTime) return format(startTime);
  return "";
}

function getScheduleDatePreview(schedule: ScheduleForm) {
  return formatDateRule(schedule.weekday, schedule.week_of_month);
}

function getScheduleTimePreview(schedule: ScheduleForm) {
  return formatTimeRule(schedule.start_time, schedule.end_time) || "Sem horário";
}

function createSectionForms(rows: RowData[]) {
  const rowsByKey = new Map(rows.map((row) => [String(row.section_key), row]));
  const rowsByOrder = new Map(
    rows
      .filter((row) => row.sort_order !== null && row.sort_order !== undefined)
      .map((row) => [toNumber(row.sort_order), row]),
  );

  return editableSections.reduce<Record<EditableSectionKey, SectionForm>>((forms, section) => {
    const fallback = defaultSections[section.key];
    const row = rowsByKey.get(section.key) || rowsByOrder.get(fallback.sort_order);
    const metadata = (row?.metadata || fallback.metadata || {}) as Record<string, unknown>;
    const emails = Array.isArray(metadata.emails)
      ? metadata.emails.filter((email): email is string => typeof email === "string").join("\n")
      : "";

    forms[section.key] = {
      id: toText(row?.id) || undefined,
      section_key: section.key,
      label: section.label,
      description: section.description,
      badge_label: toText(row?.badge_label ?? fallback.badge_label),
      title: toText(row?.title ?? fallback.title),
      subtitle: toText(row?.subtitle ?? fallback.subtitle),
      content: toText(row?.content ?? fallback.content),
      image_url: toText(row?.image_url ?? fallback.image_url),
      address: toText(metadata.address),
      phone: toText(metadata.phone),
      emails,
      facebook: toText(metadata.facebook),
      instagram: toText(metadata.instagram),
      sort_order: toNumber(row?.sort_order, fallback.sort_order),
    };

    return forms;
  }, {} as Record<EditableSectionKey, SectionForm>);
}

function createSectionPayload(form: SectionForm) {
  const payload: Record<string, unknown> = {
    section_key: form.section_key,
    badge_label: emptyToNull(form.badge_label),
    title: form.title.trim() || form.label,
    subtitle: emptyToNull(form.subtitle),
    content: emptyToNull(form.content),
    image_url: emptyToNull(form.image_url),
    sort_order: form.sort_order,
    is_active: true,
  };

  if (form.section_key === "footer") {
    payload.metadata = {
      address: form.address.trim(),
      phone: form.phone.trim(),
      emails: form.emails
        .split("\n")
        .map((email) => email.trim())
        .filter(Boolean),
      facebook: form.facebook.trim(),
      instagram: form.instagram.trim(),
    };
  }

  return payload;
}

function mapSchedule(row: RowData): ScheduleForm {
  const dateRule = parseDateRule(toText(row.date_label));
  const timeRule = parseTimeRule(toText(row.time_label));

  return {
    id: toText(row.id) || undefined,
    title: toText(row.title),
    description: toText(row.description),
    date_label: toText(row.date_label),
    time_label: toText(row.time_label),
    weekday: dateRule.weekday,
    week_of_month: dateRule.week_of_month,
    start_time: timeRule.start_time,
    end_time: timeRule.end_time,
    location: toText(row.location),
    type: toText(row.type) || "Culto",
    recurring: row.recurring !== false,
    is_active: row.is_active !== false,
    sort_order: toNumber(row.sort_order),
  };
}

function normalizeUniqueKey(value: string | number | null | undefined) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function limitUniqueScheduleForms(schedules: ScheduleForm[]) {
  const seenSchedules = new Set<string>();

  return schedules.filter((schedule) => {
    const key = [
      schedule.title,
      schedule.time_label,
      schedule.location,
      schedule.type,
    ]
      .map(normalizeUniqueKey)
      .join("|");

    if (seenSchedules.has(key)) return false;
    seenSchedules.add(key);
    return true;
  });
}

function mapPhoto(row: RowData): PhotoForm {
  return {
    id: toText(row.id) || undefined,
    image_url: toText(row.image_url),
    alt_text: toText(row.alt_text),
    album_label: toText(row.album_label) || "Geral",
    is_featured: row.is_featured === true,
    is_home_visible: row.is_home_visible !== false,
    is_active: row.is_active !== false,
    sort_order: toNumber(row.sort_order),
  };
}

function limitUniquePhotoForms(photos: PhotoForm[], limit = 20) {
  const seenPhotos = new Set<string>();

  return photos
    .filter((photo) => {
      const key = normalizeUniqueKey(photo.image_url);
      if (seenPhotos.has(key)) return false;
      seenPhotos.add(key);
      return true;
    })
    .slice(0, limit);
}

function mapDevotional(row?: RowData): DevotionalForm {
  if (!row) return emptyDevotional;

  return {
    id: toText(row.id) || undefined,
    label: toText(row.label) || "Devocional da Semana",
    title: toText(row.title),
    verse: toText(row.verse),
    reference: toText(row.reference),
    short_text: toText(row.short_text),
    full_text: toText(row.full_text),
    theme: toText(row.theme),
    reading_label: toText(row.reading_label) || "Reflexão breve",
    is_active: row.is_active !== false,
    published_at: typeof row.published_at === "string" ? row.published_at.slice(0, 16) : "",
  };
}

function mapBibleStudy(row?: RowData): BibleStudyForm {
  if (!row) return emptyBibleStudy;

  return {
    id: toText(row.id) || undefined,
    title: toText(row.title),
    slug: toText(row.slug),
    category_label: toText(row.category_label) || "Estudo Bíblico",
    summary: toText(row.summary),
    content: toText(row.content),
    cover_image_url: toText(row.cover_image_url),
    author_name: toText(row.author_name) || "AD Ministério Missionário",
    is_featured: row.is_featured === true,
    is_active: row.is_active !== false,
    published_at: typeof row.published_at === "string" ? row.published_at.slice(0, 16) : "",
    sort_order: toNumber(row.sort_order),
  };
}

function limitUniqueDevotionalForms(devotionals: DevotionalForm[]) {
  const seenDevotionals = new Set<string>();

  return devotionals.filter((devotional) => {
    const key = [
      devotional.title,
      devotional.verse,
      devotional.reference,
    ]
      .map(normalizeUniqueKey)
      .join("|");

    if (seenDevotionals.has(key)) return false;
    seenDevotionals.add(key);
    return true;
  });
}

function limitUniqueBibleStudyForms(studies: BibleStudyForm[]) {
  const seenStudies = new Set<string>();

  return studies.filter((study) => {
    const key = normalizeUniqueKey(study.slug || study.title);
    if (seenStudies.has(key)) return false;
    seenStudies.add(key);
    return true;
  });
}

function mapPrayer(row: RowData): PrayerForm {
  return {
    id: toText(row.id) || undefined,
    name: toText(row.name) || "Sem nome",
    message: toText(row.message),
    status: toText(row.status) || "new",
    created_at: toText(row.created_at),
  };
}

function createSchedulePayload(schedule: ScheduleForm) {
  const dateLabel = formatDateRule(schedule.weekday, schedule.week_of_month);
  const timeLabel = formatTimeRule(schedule.start_time, schedule.end_time);

  return {
    title: schedule.title.trim(),
    description: emptyToNull(schedule.description),
    date_label: dateLabel,
    time_label: timeLabel,
    location: emptyToNull(schedule.location),
    type: schedule.type.trim() || "Culto",
    recurring: schedule.recurring,
    is_active: schedule.is_active,
    sort_order: schedule.sort_order,
  };
}

function createPhotoPayload(photo: PhotoForm) {
  return {
    image_url: photo.image_url.trim(),
    alt_text: emptyToNull(photo.alt_text),
    album_id: slugify(photo.album_label),
    album_label: photo.album_label.trim() || "Geral",
    is_featured: photo.is_featured,
    is_home_visible: photo.is_home_visible,
    is_active: photo.is_active,
    sort_order: photo.sort_order,
  };
}

function createDevotionalPayload(devotional: DevotionalForm) {
  return {
    label: devotional.label.trim() || "Devocional da Semana",
    title: devotional.title.trim(),
    verse: devotional.verse.trim(),
    reference: devotional.reference.trim(),
    short_text: devotional.short_text.trim(),
    full_text: devotional.full_text.trim(),
    theme: devotional.theme.trim() || null,
    reading_label: devotional.reading_label.trim() || "Reflexão breve",
    published_at: devotional.published_at
      ? new Date(devotional.published_at).toISOString()
      : new Date().toISOString(),
    is_active: devotional.is_active,
  };
}

function createBibleStudyPayload(study: BibleStudyForm) {
  const title = study.title.trim();
  const categoryLabel = study.category_label.trim() || "Estudo Bíblico";

  return {
    title,
    slug: slugify(study.slug || title),
    category_label: categoryLabel,
    category_slug: slugify(categoryLabel),
    summary: study.summary.trim(),
    content: study.content.trim(),
    cover_image_url: emptyToNull(study.cover_image_url),
    author_name: study.author_name.trim() || "AD Ministério Missionário",
    is_featured: study.is_featured,
    is_active: study.is_active,
    published_at: study.published_at
      ? new Date(study.published_at).toISOString()
      : new Date().toISOString(),
    sort_order: study.sort_order,
  };
}

function Admin() {
  const configStatus = getSupabaseConfigStatus();
  const queryClient = useQueryClient();
  const [initialAdminState] = useState(getInitialAdminState);
  const [session, setSession] = useState<SupabaseSession | null>(initialAdminState.session);
  const [activeTab, setActiveTab] = useState<AdminTab>(initialAdminState.activeTab);
  const [selectedSection, setSelectedSection] = useState<EditableSectionKey>("hero");
  const [selectedScheduleIndex, setSelectedScheduleIndex] = useState(0);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [selectedDevotionalIndex, setSelectedDevotionalIndex] = useState(0);
  const [selectedBibleStudyIndex, setSelectedBibleStudyIndex] = useState(0);
  const [sectionForms, setSectionForms] = useState(() => createSectionForms([]));
  const [schedules, setSchedules] = useState<ScheduleForm[]>([]);
  const [photos, setPhotos] = useState<PhotoForm[]>([]);
  const [devotionals, setDevotionals] = useState<DevotionalForm[]>([]);
  const [bibleStudies, setBibleStudies] = useState<BibleStudyForm[]>([]);
  const [prayers, setPrayers] = useState<PrayerForm[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [savingKey, setSavingKey] = useState("");
  const [message, setMessage] = useState(initialAdminState.message);
  const [loginError, setLoginError] = useState("");
  const [loginNotice, setLoginNotice] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "recover">("login");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

	  const activeTabLabel = useMemo(
	    () => tabs.find((tab) => tab.key === activeTab)?.label || "Painel",
	    [activeTab],
	  );
	  const selectedSectionForm = sectionForms[selectedSection];
	  const selectedSchedule = schedules[selectedScheduleIndex];
	  const selectedPhoto = photos[selectedPhotoIndex];
	  const selectedDevotional = devotionals[selectedDevotionalIndex];
	  const selectedBibleStudy = bibleStudies[selectedBibleStudyIndex];

	  function clearLocalSession(loginMessage = "") {
	    saveStoredSession(null);
	    removeLastActivity();
	    setSession(null);
	    setSchedules([]);
	    setPhotos([]);
	    setDevotionals([]);
	    setBibleStudies([]);
	    setPrayers([]);
	    setSavingKey("");
	    setMessage("");
	    setLoginError(loginMessage);
	  }

	  function handlePanelError(error: unknown, fallback: string) {
	    if (isSessionExpiredError(error)) {
	      clearLocalSession("Sessão encerrada. Entre novamente.");
	      return;
	    }

	    setMessage(error instanceof Error ? error.message : fallback);
	  }

	  async function invalidatePublicContent(keys?: Array<readonly string[]>) {
	    const queryKeys = keys || Object.values(siteContentQueryKeys);
	    await Promise.all(queryKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
	  }

  async function loadContent() {
    if (!session?.access_token) return;

    setIsLoading(true);
    setMessage("");

    try {
      const [sectionRows, scheduleRows, devotionalRows, photoRows, prayerRows] =
        await Promise.all([
          listRows<RowData>(
            "site_sections",
            "select=*&order=sort_order.asc,section_key.asc",
            session.access_token,
          ),
          listRows<RowData>(
            "service_schedules",
            "select=*&order=sort_order.asc,title.asc",
            session.access_token,
          ),
          listRows<RowData>(
            "devotionals",
            "select=*&order=published_at.desc,created_at.desc",
            session.access_token,
          ),
          listRows<RowData>(
            "gallery_photos",
            "select=*&order=sort_order.asc,created_at.desc",
            session.access_token,
          ),
          listRows<RowData>(
            "prayer_requests",
            "select=*&order=created_at.desc",
            session.access_token,
          ),
        ]);
      let bibleStudyRows: RowData[] = [];

      try {
        bibleStudyRows = await listRows<RowData>(
          "bible_studies",
          "select=*&order=is_featured.desc,published_at.desc,sort_order.asc",
          session.access_token,
        );
      } catch {
        bibleStudyRows = [];
      }

      setSectionForms(createSectionForms(sectionRows));
      setSchedules(limitUniqueScheduleForms(scheduleRows.map(mapSchedule)));
      setDevotionals(limitUniqueDevotionalForms(devotionalRows.map(mapDevotional)));
      setBibleStudies(limitUniqueBibleStudyForms(bibleStudyRows.map(mapBibleStudy)));
      setPhotos(limitUniquePhotoForms(photoRows.map(mapPhoto)));
      setPrayers(prayerRows.map(mapPrayer));
      setSelectedScheduleIndex(0);
      setSelectedPhotoIndex(0);
      setSelectedDevotionalIndex(0);
      setSelectedBibleStudyIndex(0);
    } catch (error) {
      handlePanelError(error, "Não foi possível carregar o painel.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (session?.access_token) {
      void loadContent();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.access_token]);

	  useEffect(() => {
	    if (!session?.access_token) return;

    let timeoutId: ReturnType<typeof window.setTimeout>;
    const activityEvents = ["mousedown", "keydown", "touchstart", "scroll"] as const;

    const logoutByIdle = () => {
      clearLocalSession("Sessão encerrada por inatividade.");
    };

    const scheduleIdleCheck = () => {
      window.clearTimeout(timeoutId);
      const elapsed = Date.now() - getLastActivity();
      const remaining = idleTimeoutMs - elapsed;

      if (remaining <= 0) {
        logoutByIdle();
        return;
      }

      timeoutId = window.setTimeout(logoutByIdle, remaining);
    };

    const registerActivity = () => {
      saveLastActivity();
      scheduleIdleCheck();
    };

    if (!window.localStorage.getItem(activityStorageKey)) {
      saveLastActivity();
    }

    scheduleIdleCheck();
    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, registerActivity, { passive: true });
    });

    return () => {
      window.clearTimeout(timeoutId);
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, registerActivity);
      });
    };
	    // eslint-disable-next-line react-hooks/exhaustive-deps
	  }, [session?.access_token]);

	  useEffect(() => {
	    if (!session?.refresh_token) return;

	    const expiresAtMs = session.expires_at ? session.expires_at * 1000 : Date.now() + 45 * 60 * 1000;
	    const refreshDelay = Math.max(1000, expiresAtMs - Date.now() - 60 * 1000);

	    const timeoutId = window.setTimeout(async () => {
	      try {
	        const nextSession = await refreshSession(session.refresh_token);
	        saveStoredSession(nextSession);
	        setSession(nextSession);
	      } catch {
	        clearLocalSession("Sessão encerrada. Entre novamente.");
	      }
	    }, refreshDelay);

	    return () => window.clearTimeout(timeoutId);
	    // eslint-disable-next-line react-hooks/exhaustive-deps
	  }, [session?.refresh_token, session?.expires_at]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    setLoginNotice("");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") || "").trim();
    const password = String(formData.get("password") || "");

    if (!email || !password) {
      setLoginError("Preencha e-mail e senha.");
      return;
    }

	    try {
	      const nextSession = await signInWithPassword(email, password);
	      saveStoredSession(nextSession);
	      saveLastActivity();
	      setSession(nextSession);
	    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "";

      if (import.meta.env.DEV && errorMessage.toLowerCase().includes("invalid login credentials")) {
        try {
          const createdSession = await signUpWithPassword(email, password);
	          if (createdSession.access_token) {
	            saveStoredSession(createdSession);
	            saveLastActivity();
	            setSession(createdSession);
	            return;
	          }

          setLoginError("Acesso criado, mas o Supabase exige confirmação de e-mail.");
          return;
        } catch (signupError) {
          setLoginError(
            signupError instanceof Error
              ? signupError.message
              : "Não foi possível criar o acesso local.",
          );
          return;
        }
      }

	      setLoginError(errorMessage || "Não foi possível entrar no painel.");
    }
  }

  async function handleForgotPassword(emailValue?: string) {
    const email = String(emailValue || loginEmail || "").trim();
    setLoginError("");
    setLoginNotice("");

    if (!email) {
      setLoginError("Informe o e-mail para receber a recuperação de senha.");
      return;
    }

    setSavingKey("password-reset");

    try {
      await requestPasswordReset(email, `${window.location.origin}/admin`);
      if (session?.access_token) {
        setMessage("Enviamos um link de recuperação para este e-mail.");
      } else {
        setLoginNotice("Enviamos um link de recuperação para este e-mail.");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Não foi possível enviar a recuperação de senha.";

      if (session?.access_token) {
        setMessage(errorMessage);
      } else {
        setLoginError(errorMessage);
      }
    } finally {
      setSavingKey("");
    }
  }

  async function handlePasswordRecovery(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("recovery-email") || loginEmail || "").trim();
    setLoginEmail(email);
    await handleForgotPassword(email);
  }

  function openRecoveryMode() {
    setAuthMode("recover");
    setLoginError("");
    setLoginNotice("");
  }

  function openLoginMode() {
    setAuthMode("login");
    setLoginError("");
    setLoginNotice("");
  }

  async function saveAccount(payload: { email?: string; password?: string }) {
    if (!session?.access_token) return;

    if (!payload.email && !payload.password) {
      setMessage("Altere o e-mail ou informe uma nova senha antes de salvar.");
      return;
    }

    setSavingKey("account");
    setMessage("");

    try {
      const user = await updateCurrentUser(session.access_token, payload);
      const nextSession = {
        ...session,
        user: {
          id: user.id || session.user?.id || "",
          email: user.email || payload.email || session.user?.email,
        },
      };

      saveStoredSession(nextSession);
      setSession(nextSession);
      setMessage(payload.email ? "Conta atualizada. Confirme o novo e-mail se o Supabase solicitar." : "Senha atualizada.");
    } catch (error) {
      handlePanelError(error, "Não foi possível atualizar a conta.");
    } finally {
      setSavingKey("");
    }
  }

  async function createAdminAccess(email: string) {
    if (!session?.access_token) return;

    setSavingKey("admin-create");
    setMessage("");

    try {
      const result = await inviteAdmin(email, session.access_token);
      setMessage(`${result.message} ${result.admins_count}/${result.admins_limit} administradores cadastrados.`);
    } catch (error) {
      handlePanelError(error, "Não foi possível cadastrar o novo e-mail.");
    } finally {
      setSavingKey("");
    }
  }

	  async function handleLogout() {
	    try {
	      if (session?.access_token) {
	        await signOut(session.access_token);
	      }
	    } catch {
	      // A sessão local é limpa mesmo se o logout remoto falhar.
	    } finally {
	      clearLocalSession();
	    }
	  }

  async function saveSection(sectionKey: EditableSectionKey) {
    const form = sectionForms[sectionKey];
    if (!session?.access_token || !form) return;

    setSavingKey(`section-${sectionKey}`);
    setMessage("");

    try {
      const payload = createSectionPayload(form);
      const savedRows = form.id
        ? await updateRow<RowData>("site_sections", form.id, payload, session.access_token)
        : await insertRow<RowData>("site_sections", payload, session.access_token);

      const savedRow = savedRows[0];
      if (savedRow?.id) {
        setSectionForms((current) => ({
          ...current,
          [sectionKey]: { ...current[sectionKey], id: String(savedRow.id) },
        }));
      }

      await invalidatePublicContent([siteContentQueryKeys.sections]);
      setMessage("Texto salvo.");
	    } catch (error) {
	      handlePanelError(error, "Não foi possível salvar o texto.");
    } finally {
      setSavingKey("");
    }
  }

  async function saveSchedule(index: number) {
    const schedule = schedules[index];
    if (!session?.access_token || !schedule) return;

    if (!schedule.title.trim() || !schedule.start_time.trim()) {
      setMessage("Preencha nome e horário de início antes de salvar.");
      return;
    }

    setSavingKey(`schedule-${index}`);
    setMessage("");

    try {
      const payload = createSchedulePayload(schedule);
      const savedRows = schedule.id
        ? await updateRow<RowData>("service_schedules", schedule.id, payload, session.access_token)
        : await insertRow<RowData>("service_schedules", payload, session.access_token);
      const savedRow = savedRows[0];

      if (savedRow?.id) {
        setSchedules((current) =>
          current.map((item, itemIndex) =>
            itemIndex === index ? { ...item, id: String(savedRow.id) } : item,
          ),
        );
      }

      await invalidatePublicContent([siteContentQueryKeys.schedules]);
      setMessage("Horário salvo.");
	    } catch (error) {
	      handlePanelError(error, "Não foi possível salvar o horário.");
    } finally {
      setSavingKey("");
    }
  }

  async function deleteSchedule(index: number) {
    const schedule = schedules[index];
    if (!schedule) return;
    if (!window.confirm(`Remover "${schedule.title || "este horário"}"?`)) return;

    if (!schedule.id) {
      setSchedules((current) => current.filter((_, itemIndex) => itemIndex !== index));
      setSelectedScheduleIndex(0);
      return;
    }

    setSavingKey(`schedule-${index}`);
    setMessage("");

    try {
      await deleteRow("service_schedules", schedule.id, session?.access_token);
      setSchedules((current) => current.filter((_, itemIndex) => itemIndex !== index));
      setSelectedScheduleIndex(0);
      await invalidatePublicContent([siteContentQueryKeys.schedules]);
      setMessage("Horário removido.");
	    } catch (error) {
	      handlePanelError(error, "Não foi possível remover o horário.");
    } finally {
      setSavingKey("");
    }
  }

  async function savePhoto(index: number) {
    const photo = photos[index];
    if (!session?.access_token || !photo) return;

    const featuredCount = photos.filter((item) => item.is_featured).length;
    if (photo.is_featured && featuredCount > 2) {
      setMessage("A galeria permite no máximo 2 fotos em destaque.");
      return;
    }

    if (!photo.id && photos.length > 20) {
      setMessage("A galeria permite no máximo 20 fotos.");
      return;
    }

    if (!photo.image_url.trim()) {
      setMessage("Informe o link da imagem antes de salvar.");
      return;
    }

    setSavingKey(`photo-${index}`);
    setMessage("");

    try {
      const payload = createPhotoPayload(photo);
      const savedRows = photo.id
        ? await updateRow<RowData>("gallery_photos", photo.id, payload, session.access_token)
        : await insertRow<RowData>("gallery_photos", payload, session.access_token);
      const savedRow = savedRows[0];

      if (savedRow?.id) {
        setPhotos((current) =>
          current.map((item, itemIndex) =>
            itemIndex === index ? { ...item, id: String(savedRow.id) } : item,
          ),
        );
      }

      await invalidatePublicContent([siteContentQueryKeys.photos]);
      setMessage("Foto salva.");
	    } catch (error) {
	      handlePanelError(error, "Não foi possível salvar a foto.");
    } finally {
      setSavingKey("");
    }
  }

  async function deletePhoto(index: number) {
    const photo = photos[index];
    if (!photo) return;
    if (!window.confirm("Remover esta foto?")) return;

    if (!photo.id) {
      setPhotos((current) => current.filter((_, itemIndex) => itemIndex !== index));
      setSelectedPhotoIndex(0);
      return;
    }

    setSavingKey(`photo-${index}`);
    setMessage("");

    try {
      await deleteRow("gallery_photos", photo.id, session?.access_token);
      setPhotos((current) => current.filter((_, itemIndex) => itemIndex !== index));
      setSelectedPhotoIndex(0);
      await invalidatePublicContent([siteContentQueryKeys.photos]);
      setMessage("Foto removida.");
	    } catch (error) {
	      handlePanelError(error, "Não foi possível remover a foto.");
    } finally {
      setSavingKey("");
    }
  }

  async function saveDevotional() {
    if (!session?.access_token) return;
    const devotional = devotionals[selectedDevotionalIndex];
    if (!devotional) return;

    if (!devotional.title.trim() || !devotional.verse.trim() || !devotional.reference.trim()) {
      setMessage("Preencha título, versículo e referência antes de salvar.");
      return;
    }

    setSavingKey("devotional");
    setMessage("");

    try {
      const payload = createDevotionalPayload(devotional);
      const savedRows = devotional.id
        ? await updateRow<RowData>("devotionals", devotional.id, payload, session.access_token)
        : await insertRow<RowData>("devotionals", payload, session.access_token);
      const savedRow = savedRows[0];

      if (savedRow?.id) {
        setDevotionals((current) =>
          current.map((item, index) =>
            index === selectedDevotionalIndex ? { ...item, id: String(savedRow.id) } : item,
          ),
        );
      }

      await invalidatePublicContent([siteContentQueryKeys.devotional, siteContentQueryKeys.devotionals]);
      setMessage("Devocional salvo.");
	    } catch (error) {
	      handlePanelError(error, "Não foi possível salvar o devocional.");
    } finally {
      setSavingKey("");
    }
  }

  async function deleteDevotional() {
    if (!session?.access_token) return;

    const devotional = devotionals[selectedDevotionalIndex];
    if (!devotional) return;
    if (!window.confirm(`Apagar "${devotional.title || "esta devocional"}"?`)) return;

    if (!devotional.id) {
      setDevotionals((current) => current.filter((_, index) => index !== selectedDevotionalIndex));
      setSelectedDevotionalIndex(0);
      setMessage("Devocional removida.");
      return;
    }

    setSavingKey("devotional-delete");
    setMessage("");

    try {
      await deleteRow("devotionals", devotional.id, session.access_token);
      setDevotionals((current) => current.filter((_, index) => index !== selectedDevotionalIndex));
      setSelectedDevotionalIndex(0);
      await invalidatePublicContent([siteContentQueryKeys.devotional, siteContentQueryKeys.devotionals]);
      setMessage("Devocional removida.");
    } catch (error) {
      handlePanelError(error, "Não foi possível remover a devocional.");
    } finally {
      setSavingKey("");
    }
  }

  function addDevotional() {
    const nextDevotional: DevotionalForm = {
      ...emptyDevotional,
      published_at: new Date().toISOString().slice(0, 16),
    };

    setDevotionals((current) => [nextDevotional, ...current]);
    setSelectedDevotionalIndex(0);
    setMessage("Nova devocional criada. Preencha os campos e salve.");
  }

  function updateDevotional(index: number, patch: Partial<DevotionalForm>) {
    setDevotionals((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    );
  }

  async function saveBibleStudy() {
    if (!session?.access_token) return;
    const study = bibleStudies[selectedBibleStudyIndex];
    if (!study) return;

    if (!study.title.trim() || !study.summary.trim() || !study.content.trim()) {
      setMessage("Preencha título, resumo e texto completo antes de salvar.");
      return;
    }

    setSavingKey("bible-study");
    setMessage("");

    try {
      const payload = createBibleStudyPayload(study);
      const savedRows = study.id
        ? await updateRow<RowData>("bible_studies", study.id, payload, session.access_token)
        : await insertRow<RowData>("bible_studies", payload, session.access_token);
      const savedRow = savedRows[0];

      if (savedRow?.id) {
        setBibleStudies((current) =>
          current.map((item, index) =>
            index === selectedBibleStudyIndex
              ? {
                  ...item,
                  id: String(savedRow.id),
                  slug: toText(savedRow.slug) || item.slug,
                }
              : item,
          ),
        );
      }

      await invalidatePublicContent([siteContentQueryKeys.bibleStudies]);
      setMessage("Estudo bíblico salvo.");
    } catch (error) {
      handlePanelError(error, "Não foi possível salvar o estudo bíblico. Rode o SQL de estudos no Supabase antes de usar esta aba.");
    } finally {
      setSavingKey("");
    }
  }

  async function deleteBibleStudy() {
    if (!session?.access_token) return;

    const study = bibleStudies[selectedBibleStudyIndex];
    if (!study) return;
    if (!window.confirm(`Apagar "${study.title || "este estudo"}"?`)) return;

    if (!study.id) {
      setBibleStudies((current) => current.filter((_, index) => index !== selectedBibleStudyIndex));
      setSelectedBibleStudyIndex(0);
      setMessage("Estudo removido.");
      return;
    }

    setSavingKey("bible-study-delete");
    setMessage("");

    try {
      await deleteRow("bible_studies", study.id, session.access_token);
      setBibleStudies((current) => current.filter((_, index) => index !== selectedBibleStudyIndex));
      setSelectedBibleStudyIndex(0);
      await invalidatePublicContent([siteContentQueryKeys.bibleStudies]);
      setMessage("Estudo removido.");
    } catch (error) {
      handlePanelError(error, "Não foi possível remover o estudo bíblico.");
    } finally {
      setSavingKey("");
    }
  }

  function addBibleStudy() {
    const nextOrder = Math.max(0, ...bibleStudies.map((study) => study.sort_order)) + 1;
    const nextStudy: BibleStudyForm = {
      ...emptyBibleStudy,
      published_at: new Date().toISOString().slice(0, 16),
      sort_order: nextOrder,
    };

    setBibleStudies((current) => [nextStudy, ...current]);
    setSelectedBibleStudyIndex(0);
    setMessage("Novo estudo bíblico criado. Preencha os campos e salve.");
  }

  function updateBibleStudy(index: number, patch: Partial<BibleStudyForm>) {
    setBibleStudies((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    );
  }

  async function updatePrayerStatus(prayer: PrayerForm, status: string) {
    if (!session?.access_token || !prayer.id) return;

    setSavingKey(`prayer-${prayer.id}`);
    setMessage("");

    try {
      await updateRow("prayer_requests", prayer.id, { status }, session.access_token);
      setPrayers((current) =>
        current.map((item) => (item.id === prayer.id ? { ...item, status } : item)),
      );
      setMessage("Pedido atualizado.");
	    } catch (error) {
	      handlePanelError(error, "Não foi possível atualizar o pedido.");
    } finally {
      setSavingKey("");
    }
  }

  async function deletePrayer(prayer: PrayerForm) {
    if (!session?.access_token || !prayer.id) return;

    const confirmed = window.confirm("Deseja apagar este pedido de oração?");
    if (!confirmed) return;

    setSavingKey(`prayer-delete-${prayer.id}`);
    setMessage("");

    try {
      await deleteRow("prayer_requests", prayer.id, session.access_token);
      setPrayers((current) => current.filter((item) => item.id !== prayer.id));
      setMessage("Pedido removido.");
    } catch (error) {
      handlePanelError(error, "Não foi possível remover o pedido.");
    } finally {
      setSavingKey("");
    }
  }

  function addSchedule() {
    setMessage("");
    const nextOrder = Math.max(0, ...schedules.map((schedule) => schedule.sort_order)) + 1;
    const nextSchedule: ScheduleForm = {
      title: "",
      description: "",
      date_label: "Todos os domingos",
      time_label: "",
      weekday: 0,
      week_of_month: 0,
      start_time: "",
      end_time: "",
      location: "Templo Principal",
      type: "Culto",
      recurring: true,
      is_active: true,
      sort_order: nextOrder,
    };

    setSchedules((current) => [...current, nextSchedule]);
    setSelectedScheduleIndex(schedules.length);
  }

  function addPhoto() {
    setMessage("");
    if (photos.length >= 20) {
      setMessage("A galeria permite no máximo 20 fotos.");
      return;
    }

    const nextOrder = Math.max(0, ...photos.map((photo) => photo.sort_order)) + 1;
    const nextPhoto: PhotoForm = {
      image_url: "",
      alt_text: "",
      album_label: "Cultos",
      is_featured: false,
      is_home_visible: true,
      is_active: true,
      sort_order: nextOrder,
    };

    setPhotos((current) => [...current, nextPhoto]);
    setSelectedPhotoIndex(photos.length);
  }

  if (!configStatus.isConfigured) {
    return (
      <main className="admin-panel min-h-screen bg-slate-200 px-4 py-10">
        <div className="mx-auto max-w-xl rounded-lg border border-slate-300 bg-slate-50 p-6 shadow-sm">
          <h1 className="text-2xl font-black text-blue-950">Painel sem Supabase</h1>
          <p className="mt-3 text-sm text-slate-600">
            Preencha o arquivo .env.local com VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.
          </p>
        </div>
      </main>
    );
  }

  if (!session?.access_token) {
    return (
      <main className="admin-panel relative flex min-h-screen items-center justify-center overflow-hidden bg-blue-950 px-4 py-10">
        <img
          src="/map.jpg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-blue-950/70" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(14,165,233,0.22),transparent_58%)]" />

        <div className="relative z-10 w-full max-w-md rounded-xl border border-white/70 bg-white/[0.90] p-6 shadow-[0_0_34px_rgba(255,255,255,0.24)] backdrop-blur-md before:absolute before:inset-x-8 before:top-0 before:h-px before:bg-white">
          <div className="mb-6 flex items-center gap-3 border-b border-slate-200 pb-5">
            <img src="/logo.png" alt="Logo ADMM" className="h-12 w-auto shrink-0" />
            <div>
              <p className="text-sm font-black text-blue-950">ADMM</p>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-500">
                Painel administrativo
              </p>
            </div>
          </div>

          <Link to="/" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition-colors hover:text-blue-950">
            <ArrowLeft className="h-4 w-4" />
            Voltar para o site
          </Link>

          {authMode === "login" ? (
            <>
              <h1 className="text-2xl font-black text-blue-950">Entrar no painel</h1>
              <p className="mt-1 text-sm text-slate-500">Acesso administrativo da igreja.</p>

              <form onSubmit={handleLogin} className="mt-6 space-y-4">
                <div>
                  <FieldLabel htmlFor="admin-email">E-mail</FieldLabel>
                  <Input
                    id="admin-email"
                    name="email"
                    type="email"
                    value={loginEmail}
                    onChange={(event) => setLoginEmail(event.target.value)}
                    required
                    className="rounded-md"
                    autoComplete="email"
                  />
                </div>

                <div>
                  <FieldLabel htmlFor="admin-password">Senha</FieldLabel>
                  <div className="relative">
                    <Input
                      id="admin-password"
                      name="password"
                      type={isPasswordVisible ? "text" : "password"}
                      required
                      className="rounded-md pr-11"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setIsPasswordVisible((current) => !current)}
                      className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-200 hover:text-blue-950"
                      aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {isPasswordVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                    {loginError}
                  </p>
                )}

                {loginNotice && (
                  <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                    {loginNotice}
                  </p>
                )}

                <Button className="h-11 w-full rounded-md bg-blue-950 font-bold text-white hover:bg-blue-900">
                  Entrar
                </Button>

                <button
                  type="button"
                  onClick={openRecoveryMode}
                  className="w-full rounded-md px-3 py-2 text-center text-sm font-bold text-blue-950 transition-colors hover:bg-slate-200 hover:text-blue-950"
                >
                  Esqueci minha senha
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-black text-blue-950">Recuperar senha</h1>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Informe o e-mail do administrador. O sistema enviará um link para criar uma nova senha.
              </p>

              <form onSubmit={handlePasswordRecovery} className="mt-6 space-y-4">
                <div>
                  <FieldLabel htmlFor="recovery-email">E-mail de acesso</FieldLabel>
                  <Input
                    id="recovery-email"
                    name="recovery-email"
                    type="email"
                    value={loginEmail}
                    onChange={(event) => setLoginEmail(event.target.value)}
                    required
                    className="rounded-md"
                    autoComplete="email"
                  />
                </div>

                {loginError && (
                  <p className="rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
                    {loginError}
                  </p>
                )}

                {loginNotice && (
                  <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
                    {loginNotice}
                  </p>
                )}

                <Button
                  disabled={savingKey === "password-reset"}
                  className="h-11 w-full rounded-md bg-blue-950 font-bold text-white hover:bg-blue-900 disabled:opacity-70"
                >
                  {savingKey === "password-reset" ? "Enviando..." : "Enviar link de recuperação"}
                </Button>

                <button
                  type="button"
                  onClick={openLoginMode}
                  className="w-full rounded-md px-3 py-2 text-center text-sm font-bold text-blue-950 transition-colors hover:bg-slate-200 hover:text-blue-950"
                >
                  Voltar para o login
                </button>
              </form>
            </>
          )}
        </div>
      </main>
    );
  }

  function updateSection(sectionKey: EditableSectionKey, patch: Partial<SectionForm>) {
    setSectionForms((current) => ({
      ...current,
      [sectionKey]: { ...current[sectionKey], ...patch },
    }));
  }

  function updateSchedule(index: number, patch: Partial<ScheduleForm>) {
    setSchedules((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    );
  }

  function updatePhoto(index: number, patch: Partial<PhotoForm>) {
    if (patch.is_featured === true) {
      const featuredCount = photos.filter((photo, itemIndex) => itemIndex !== index && photo.is_featured).length;

      if (featuredCount >= 2) {
        setMessage("A galeria permite no máximo 2 fotos em destaque.");
        return;
      }
    }

    setPhotos((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
    );
  }

  function selectTab(tab: AdminTab) {
    setMessage("");
    setActiveTab(tab);
  }

  function selectSection(section: EditableSectionKey) {
    setMessage("");
    setSelectedSection(section);
  }

  function selectSchedule(index: number) {
    setMessage("");
    setSelectedScheduleIndex(index);
  }

  function selectPhoto(index: number) {
    setMessage("");
    setSelectedPhotoIndex(index);
  }

  function selectDevotional(index: number) {
    setMessage("");
    setSelectedDevotionalIndex(index);
  }

  function selectBibleStudy(index: number) {
    setMessage("");
    setSelectedBibleStudyIndex(index);
  }

  return (
    <main className="admin-panel min-h-screen bg-slate-200 text-slate-900">
      <div className="mx-auto flex max-w-[1380px] flex-col lg:min-h-screen lg:flex-row">
        <aside className="border-b border-slate-300 bg-slate-50 lg:w-64 lg:border-b-0 lg:border-r">
          <div className="p-4">
            <div className="mb-4 flex items-center gap-3 border-b border-slate-200 pb-4">
              <img src="/logo.png" alt="Logo ADMM" className="h-9 w-auto" />
              <div>
                <p className="text-sm font-black text-blue-950">ADMM</p>
                <p className="text-xs text-slate-500">Conteúdo do site</p>
              </div>
            </div>

            <nav className="grid gap-1 sm:grid-cols-7 lg:grid-cols-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = tab.key === activeTab;

                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => selectTab(tab.key)}
                    className={`flex h-10 items-center gap-2 rounded-md px-3 text-left text-sm font-semibold ${
                      isActive
                        ? "bg-blue-950 text-white"
                        : "text-slate-600 hover:bg-slate-200 hover:text-blue-950"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? "text-orange-300" : "text-slate-400"}`} />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 grid gap-1 border-t border-slate-200 pt-4">
              <Link
                to="/"
                className="flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-slate-600 hover:bg-slate-200"
              >
                <ArrowLeft className="h-4 w-4" />
                Ver site
              </Link>
              <button
                type="button"
                onClick={loadContent}
                disabled={isLoading}
                className="flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-50"
              >
                <RefreshCcw className="h-4 w-4" />
                Atualizar
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </button>
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1 p-4 md:p-6">
          <header className="mb-4 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-2xl font-black text-blue-950">{activeTabLabel}</h1>
              <p className="text-sm text-slate-500">
                {isLoading ? "Carregando..." : "Escolha um item e edite no painel ao lado."}
              </p>
            </div>
          </header>

          {message && (
            <p className="mb-4 rounded-md border border-orange-100 bg-orange-50 px-3 py-2 text-sm font-semibold text-blue-950">
              {message}
            </p>
          )}

          {activeTab === "texts" && selectedSectionForm && (
            <TextsTab
              selectedSection={selectedSection}
              selectedSectionForm={selectedSectionForm}
              savingKey={savingKey}
              accessToken={session.access_token}
              onSelectSection={selectSection}
              onSaveSection={saveSection}
              onUpdateSection={updateSection}
              onUploadError={setMessage}
            />
          )}

          {activeTab === "schedules" && (
            <SchedulesTab
              schedules={schedules}
              selectedSchedule={selectedSchedule}
              selectedScheduleIndex={selectedScheduleIndex}
              savingKey={savingKey}
              onAddSchedule={addSchedule}
              onSelectSchedule={selectSchedule}
              onSaveSchedule={saveSchedule}
              onDeleteSchedule={deleteSchedule}
              onUpdateSchedule={updateSchedule}
              getScheduleDatePreview={getScheduleDatePreview}
              getScheduleTimePreview={getScheduleTimePreview}
            />
          )}

          {activeTab === "photos" && (
            <PhotosTab
              photos={photos}
              selectedPhoto={selectedPhoto}
              selectedPhotoIndex={selectedPhotoIndex}
              savingKey={savingKey}
              accessToken={session.access_token}
              onAddPhoto={addPhoto}
              onSelectPhoto={selectPhoto}
              onSavePhoto={savePhoto}
              onDeletePhoto={deletePhoto}
              onUpdatePhoto={updatePhoto}
              onUploadError={setMessage}
            />
          )}

          {activeTab === "devotional" && (
            <DevotionalTab
              devotionals={devotionals}
              selectedDevotional={selectedDevotional}
              selectedDevotionalIndex={selectedDevotionalIndex}
              savingKey={savingKey}
              onAddDevotional={addDevotional}
              onSelectDevotional={selectDevotional}
              onSaveDevotional={saveDevotional}
              onDeleteDevotional={deleteDevotional}
              onUpdateDevotional={updateDevotional}
            />
          )}

          {activeTab === "studies" && (
            <BibleStudiesTab
              studies={bibleStudies}
              selectedStudy={selectedBibleStudy}
              selectedStudyIndex={selectedBibleStudyIndex}
              savingKey={savingKey}
              accessToken={session.access_token}
              onAddStudy={addBibleStudy}
              onSelectStudy={selectBibleStudy}
              onSaveStudy={saveBibleStudy}
              onDeleteStudy={deleteBibleStudy}
              onUpdateStudy={updateBibleStudy}
              onUploadError={setMessage}
            />
          )}

          {activeTab === "prayers" && (
            <PrayersTab
              prayers={prayers}
              savingKey={savingKey}
              onDeletePrayer={deletePrayer}
              onUpdatePrayerStatus={updatePrayerStatus}
            />
          )}

          {activeTab === "account" && (
          <AccountTab
            currentEmail={session.user?.email || ""}
            savingKey={savingKey}
            onUpdateAccount={saveAccount}
            onCreateAdmin={createAdminAccess}
          />
          )}
        </section>
      </div>
    </main>
  );
}

export default Admin;
