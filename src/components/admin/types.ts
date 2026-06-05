import type { FileText } from "lucide-react";

export type RowData = Record<string, unknown> & { id?: string };
export type AdminTab = "texts" | "schedules" | "photos" | "devotional" | "studies" | "prayers" | "account";
export type EditableSectionKey = "hero" | "events" | "gallery" | "devotional" | "studies" | "contact" | "footer";

export type SectionForm = {
  id?: string;
  section_key: EditableSectionKey;
  label: string;
  description: string;
  badge_label: string;
  title: string;
  subtitle: string;
  content: string;
  image_url: string;
  address: string;
  phone: string;
  emails: string;
  facebook: string;
  instagram: string;
  sort_order: number;
};

export type ScheduleForm = {
  id?: string;
  title: string;
  description: string;
  date_label: string;
  time_label: string;
  weekday: number;
  week_of_month: number;
  start_time: string;
  end_time: string;
  location: string;
  type: string;
  recurring: boolean;
  is_active: boolean;
  sort_order: number;
};

export type PhotoForm = {
  id?: string;
  image_url: string;
  alt_text: string;
  album_label: string;
  is_featured: boolean;
  is_home_visible: boolean;
  is_active: boolean;
  sort_order: number;
};

export type DevotionalForm = {
  id?: string;
  label: string;
  title: string;
  verse: string;
  reference: string;
  short_text: string;
  full_text: string;
  theme: string;
  reading_label: string;
  is_active: boolean;
  published_at: string;
};

export type BibleStudyForm = {
  id?: string;
  title: string;
  slug: string;
  category_label: string;
  summary: string;
  content: string;
  cover_image_url: string;
  author_name: string;
  is_featured: boolean;
  is_active: boolean;
  published_at: string;
  sort_order: number;
};

export type PrayerForm = {
  id?: string;
  name: string;
  message: string;
  status: string;
  created_at?: string;
};

export type AdminTabItem = {
  key: AdminTab;
  label: string;
  icon: typeof FileText;
};
