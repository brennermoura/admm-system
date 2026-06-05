import { useQuery } from "@tanstack/react-query";
import {
  defaultDevotional,
  defaultBibleStudies,
  defaultPhotos,
  defaultSchedules,
  defaultSections,
  fetchBibleStudies,
  fetchGalleryPhotos,
  fetchDevotionals,
  fetchLatestDevotional,
  fetchServiceSchedules,
  fetchSiteSections,
} from "@/lib/siteData";
import { isSupabaseConfigured } from "@/lib/supabase";

export const siteContentQueryKeys = {
  sections: ["site-sections"] as const,
  schedules: ["service-schedules"] as const,
  devotional: ["latest-devotional"] as const,
  devotionals: ["devotionals"] as const,
  bibleStudies: ["bible-studies"] as const,
  photos: ["gallery-photos"] as const,
};

const queryOptions = {
  staleTime: 0,
  retry: 1,
  refetchOnMount: "always" as const,
  refetchOnWindowFocus: true,
};

export function useSiteSections() {
  return useQuery({
    queryKey: siteContentQueryKeys.sections,
    queryFn: fetchSiteSections,
    enabled: isSupabaseConfigured,
    placeholderData: defaultSections,
    ...queryOptions,
  });
}

export function useServiceSchedules() {
  return useQuery({
    queryKey: siteContentQueryKeys.schedules,
    queryFn: fetchServiceSchedules,
    enabled: isSupabaseConfigured,
    placeholderData: defaultSchedules,
    ...queryOptions,
  });
}

export function useLatestDevotional() {
  return useQuery({
    queryKey: siteContentQueryKeys.devotional,
    queryFn: fetchLatestDevotional,
    enabled: isSupabaseConfigured,
    placeholderData: defaultDevotional,
    ...queryOptions,
  });
}

export function useDevotionals() {
  return useQuery({
    queryKey: siteContentQueryKeys.devotionals,
    queryFn: fetchDevotionals,
    enabled: isSupabaseConfigured,
    placeholderData: [defaultDevotional],
    ...queryOptions,
  });
}

export function useBibleStudies() {
  return useQuery({
    queryKey: siteContentQueryKeys.bibleStudies,
    queryFn: fetchBibleStudies,
    enabled: isSupabaseConfigured,
    placeholderData: defaultBibleStudies,
    ...queryOptions,
  });
}

export function useGalleryPhotos() {
  return useQuery({
    queryKey: siteContentQueryKeys.photos,
    queryFn: fetchGalleryPhotos,
    enabled: isSupabaseConfigured,
    placeholderData: defaultPhotos,
    ...queryOptions,
  });
}
