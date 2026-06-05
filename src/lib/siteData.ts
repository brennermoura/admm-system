import { insertRowMinimal, isSupabaseConfigured, insertRow, listRows } from "@/lib/supabase";

export type SiteSection = {
  id?: string;
  section_key: string;
  badge_label: string | null;
  title: string;
  subtitle: string | null;
  content: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  metadata: Record<string, unknown> | null;
};

export type ServiceSchedule = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  type: string;
  recurring: boolean;
  is_active?: boolean;
  sort_order?: number;
};

export type DevotionalData = {
  id: string;
  label: string;
  title: string;
  verse: string;
  reference: string;
  shortText: string;
  fullText: string;
  theme: string;
  readingLabel: string;
  is_active?: boolean;
  published_at?: string | null;
};

export type BibleStudyData = {
  id: string;
  title: string;
  slug: string;
  categoryLabel: string;
  summary: string;
  content: string;
  coverImageUrl: string | null;
  authorName: string;
  isFeatured: boolean;
  isActive?: boolean;
  publishedAt?: string | null;
  sortOrder: number;
};

export type GalleryAlbum = {
  id: string;
  label: string;
};

export type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
  albumId: string;
  albumLabel: string;
  isFeatured: boolean;
  isHomeVisible: boolean;
  sortOrder: number;
};

export type PrayerRequestPayload = {
  name?: string;
  message: string;
};

export const defaultSections: Record<string, SiteSection> = {
  hero: {
    section_key: "hero",
    badge_label: "Duque de Caxias, RJ",
    title: "Assembleia de Deus",
    subtitle: "Ministério Missionário",
    content:
      "Uma igreja pentecostal, bíblica e missionária, reunindo famílias em adoração, oração e compromisso com o evangelho de Jesus Cristo.",
    image_url: null,
    is_active: true,
    sort_order: 1,
    metadata: null,
  },
  events: {
    section_key: "events",
    badge_label: "Fique por dentro",
    title: "Programação e Eventos",
    subtitle:
      "Participe dos nossos cultos, eventos e atividades. Há sempre algo especial acontecendo na nossa igreja para você e sua família.",
    content: null,
    image_url: null,
    is_active: true,
    sort_order: 2,
    metadata: null,
  },
  gallery: {
    section_key: "gallery",
    badge_label: "Nossos momentos",
    title: "Galeria de Fotos",
    subtitle:
      "Reviva os momentos especiais da nossa comunidade. Nossas fotos contam a história de vidas transformadas e de uma igreja que cresce em amor e unidade.",
    content: null,
    image_url: null,
    is_active: true,
    sort_order: 3,
    metadata: null,
  },
  devotional: {
    section_key: "devotional",
    badge_label: "Reflexão bíblica",
    title: "Devocional",
    subtitle:
      "Uma palavra para fortalecer sua fé e lembrar que Deus continua presente no meio da caminhada.",
    content: null,
    image_url: null,
    is_active: true,
    sort_order: 4,
    metadata: null,
  },
  studies: {
    section_key: "studies",
    badge_label: "Aprofunde a Palavra",
    title: "Estudos Bíblicos",
    subtitle:
      "Textos para crescer no conhecimento da Palavra de Deus, fortalecer a fé e viver o evangelho no dia a dia.",
    content: null,
    image_url: null,
    is_active: true,
    sort_order: 5,
    metadata: null,
  },
  contact: {
    section_key: "contact",
    badge_label: "Estamos aqui para orar por você",
    title: "Pedido de Oração",
    subtitle:
      "Compartilhe seu pedido conosco. Nossa equipe pastoral estará intercedendo por você e sua família com cuidado, fé e discrição.",
    content: null,
    image_url: null,
    is_active: true,
    sort_order: 6,
    metadata: null,
  },
  footer: {
    section_key: "footer",
    badge_label: null,
    title: "Ministério Missionário",
    subtitle: "Assembleia de Deus",
    content:
      "Uma igreja em adoração, oração e missão, anunciando o evangelho de Jesus Cristo em Duque de Caxias.",
    image_url: null,
    is_active: true,
    sort_order: 7,
    metadata: {
      address:
        "Rua Tulipas, 23 QD 07, Parque Chuno, Jardim Primavera\nDuque de Caxias - RJ.",
      phone: "(21) 98637-3277",
      emails: ["contatos@admm.com.br", "pastor-reginaldo@admm.com.br"],
      facebook: "https://facebook.com/assembleiadedeusministeriomissionario",
      instagram: "https://instagram.com/administeriomissionario",
    },
  },
};

export const defaultSchedules: ServiceSchedule[] = [
  {
    id: "schedule-1",
    title: "Escola Bíblica Dominical",
    description: "Estudo profundo da Palavra de Deus para todas as idades.",
    date: "Todos os domingos",
    time: "9h - 10:30h",
    location: "Salas de Aula",
    type: "Ensino",
    recurring: true,
  },
  {
    id: "schedule-2",
    title: "Culto de Adoração",
    description:
      "Um culto voltado a adorar ao Senhor pelas vitórias e livramentos da semana.",
    date: "Todos os domingos",
    time: "19h - 21h",
    location: "Templo Principal",
    type: "Culto",
    recurring: true,
  },
  {
    id: "schedule-3",
    title: "Santa Ceia",
    description:
      "Um culto voltado a adorar ao Senhor com ministração da Santa Ceia e campanha social.",
    date: "Todo 1º domingo",
    time: "19h - 21h",
    location: "Templo Principal",
    type: "Celebração",
    recurring: true,
  },
  {
    id: "schedule-4",
    title: "Culto de Missões",
    description:
      "Um culto dedicado à Grande Comissão, relatórios missionários e consagração de vidas para o campo.",
    date: "Todo 4º domingo",
    time: "19h - 21h",
    location: "Templo Principal",
    type: "Culto",
    recurring: true,
  },
  {
    id: "schedule-5",
    title: "Culto de Oração",
    description: "Momento especial de oração e busca pela presença de Deus.",
    date: "Todas as segundas",
    time: "19h - 21h",
    location: "Templo Principal",
    type: "Oração",
    recurring: true,
  },
  {
    id: "schedule-6",
    title: "Ensaio dos Departamentos (Feminino e Infantil)",
    description:
      "Preparo e ensaio de louvores para as equipes do Departamento Feminino e do Departamento Infantil.",
    date: "Toda terça",
    time: "19h - 21h",
    location: "Salas de Ensaio",
    type: "Ensaio",
    recurring: true,
  },
  {
    id: "schedule-7",
    title: "Culto de Membros",
    description:
      "Um momento especial de comunhão, onde unimos oração e clamor, e definimos juntos os rumos da nossa igreja.",
    date: "Todas as quartas",
    time: "19h - 21h",
    location: "Templo Principal",
    type: "Culto",
    recurring: false,
  },
  {
    id: "schedule-8",
    title: "Culto de Libertação",
    description:
      "Culto voltado à oração e clamor pela vida dos membros e da família e vizinhança.",
    date: "Todas as sextas",
    time: "19h - 21h",
    location: "Templo Principal",
    type: "Culto",
    recurring: false,
  },
  {
    id: "schedule-9",
    title: "Culto de Consagração",
    description:
      "Um momento de entrega total para dedicar vidas, projetos e o futuro ao Senhor.",
    date: "Todos os sábados",
    time: "8h - 10h",
    location: "Templo Principal",
    type: "Culto",
    recurring: false,
  },
];

export const defaultDevotional: DevotionalData = {
  id: "devotional-1",
  label: "Devocional da Semana",
  title: "Deus continua cuidando do caminho",
  verse: "Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.",
  reference: "Salmos 37:5",
  shortText:
    "Nem sempre conseguimos entender o tempo, as pausas e os processos. Mas a fé nos lembra que Deus não perdeu o controle da história.",
  fullText:
    "Nem sempre conseguimos entender o tempo, as pausas e os processos. Mas a fé nos lembra que Deus não perdeu o controle da história.\n\nEntregar o caminho ao Senhor não é desistir de caminhar. É reconhecer que existe uma direção maior do que a nossa pressa, uma sabedoria maior do que os nossos planos e um cuidado mais profundo do que aquilo que conseguimos perceber.\n\nHá dias em que tudo parece silencioso. Mesmo assim, Deus continua trabalhando. Ele cuida dos detalhes, sustenta o coração cansado e renova a esperança quando os olhos ainda não conseguem ver saída.\n\nHoje, descanse nessa verdade: o Senhor conhece o seu caminho. Confie, ore e siga. O mesmo Deus que começou a boa obra também é fiel para completá-la.",
  theme: "Confiança em Deus",
  readingLabel: "Reflexão breve",
};

export const defaultAlbums: GalleryAlbum[] = [
  { id: "all", label: "Todos" },
  { id: "cultos", label: "Cultos" },
  { id: "eventos", label: "Eventos" },
  { id: "comunhao", label: "Comunhão" },
];

export const defaultBibleStudies: BibleStudyData[] = [
  {
    id: "study-1",
    title: "O que significa viver pela fé",
    slug: "o-que-significa-viver-pela-fe",
    categoryLabel: "Fundamentos da Fé",
    summary:
      "Um estudo introdutório sobre a fé bíblica como confiança, obediência e caminhada diária com Deus.",
    content:
      "## Fé não é apenas sentimento\n\nA fé bíblica não depende apenas do que sentimos. Ela nasce da confiança em Deus e se manifesta em uma vida que aprende a obedecer mesmo quando nem tudo está claro.\n\n> Ora, a fé é o firme fundamento das coisas que se esperam e a prova das coisas que se não veem.\n\n### Uma caminhada diária\n\nViver pela fé é entregar a Deus o caminho, ouvir a Palavra e permitir que ela molde decisões, relacionamentos e prioridades.\n\n- Fé envolve confiança.\n- Fé produz obediência.\n- Fé permanece mesmo nos dias difíceis.\n\nQuando caminhamos pela fé, aprendemos que Deus continua presente no processo, sustentando o coração e fortalecendo a esperança.",
    coverImageUrl: "/logo.png",
    authorName: "AD Ministério Missionário",
    isFeatured: true,
    isActive: true,
    publishedAt: new Date().toISOString(),
    sortOrder: 1,
  },
  {
    id: "study-2",
    title: "A importância da oração na vida cristã",
    slug: "a-importancia-da-oracao-na-vida-crista",
    categoryLabel: "Vida Cristã",
    summary:
      "Uma reflexão bíblica sobre oração como relacionamento, dependência e comunhão com o Senhor.",
    content:
      "## Oração é comunhão\n\nA oração não é apenas uma lista de pedidos. É encontro com Deus, conversa sincera e entrega do coração diante do Pai.\n\n### Dependência do Senhor\n\nJesus ensinou seus discípulos a orar porque uma vida espiritual saudável precisa de comunhão constante.\n\n- Ore com sinceridade.\n- Ore com fé.\n- Ore com perseverança.\n\nA oração fortalece a igreja, consola o aflito e lembra ao coração que Deus ouve os seus filhos.",
    coverImageUrl: "/logo.png",
    authorName: "AD Ministério Missionário",
    isFeatured: false,
    isActive: true,
    publishedAt: new Date(Date.now() - 86400000).toISOString(),
    sortOrder: 2,
  },
];

export const defaultPhotos: GalleryPhoto[] = [
  { id: "photo-1", src: "/upload/01.jpg", alt: "Foto da galeria 1", albumId: "cultos", albumLabel: "Cultos", isFeatured: true, isHomeVisible: true, sortOrder: 1 },
  { id: "photo-2", src: "/upload/02.jpg", alt: "Foto da galeria 2", albumId: "comunhao", albumLabel: "Comunhão", isFeatured: false, isHomeVisible: true, sortOrder: 2 },
  { id: "photo-3", src: "/upload/03.jpg", alt: "Foto da galeria 3", albumId: "eventos", albumLabel: "Eventos", isFeatured: false, isHomeVisible: true, sortOrder: 3 },
  { id: "photo-4", src: "/upload/04.jpg", alt: "Foto da galeria 4", albumId: "eventos", albumLabel: "Eventos", isFeatured: false, isHomeVisible: true, sortOrder: 4 },
  { id: "photo-5", src: "/upload/05.jpg", alt: "Foto da galeria 5", albumId: "comunhao", albumLabel: "Comunhão", isFeatured: false, isHomeVisible: true, sortOrder: 5 },
  { id: "photo-6", src: "/upload/10.jpg", alt: "Foto da galeria 6", albumId: "eventos", albumLabel: "Eventos", isFeatured: true, isHomeVisible: true, sortOrder: 6 },
  { id: "photo-7", src: "/upload/07.jpg", alt: "Foto da galeria 7", albumId: "cultos", albumLabel: "Cultos", isFeatured: false, isHomeVisible: true, sortOrder: 7 },
  { id: "photo-8", src: "/upload/08.jpg", alt: "Foto da galeria 8", albumId: "comunhao", albumLabel: "Comunhão", isFeatured: false, isHomeVisible: true, sortOrder: 8 },
  { id: "photo-9", src: "/upload/09.jpg", alt: "Foto da galeria 9", albumId: "cultos", albumLabel: "Cultos", isFeatured: false, isHomeVisible: true, sortOrder: 9 },
  { id: "photo-10", src: "/upload/06.jpg", alt: "Foto da galeria 10", albumId: "eventos", albumLabel: "Eventos", isFeatured: false, isHomeVisible: true, sortOrder: 10 },
];

type SupabaseScheduleRow = {
  id: string;
  title: string;
  description: string | null;
  date_label: string;
  time_label: string;
  location: string | null;
  type: string | null;
  recurring: boolean | null;
  is_active: boolean;
  sort_order: number | null;
};

type SupabaseDevotionalRow = {
  id: string;
  label: string | null;
  title: string;
  verse: string;
  reference: string;
  short_text: string;
  full_text: string;
  theme: string | null;
  reading_label: string | null;
  is_active: boolean;
  published_at: string | null;
};

type SupabaseBibleStudyRow = {
  id: string;
  title: string;
  slug: string;
  category_label: string | null;
  summary: string;
  content: string;
  cover_image_url: string | null;
  author_name: string | null;
  is_featured: boolean | null;
  is_active: boolean;
  published_at: string | null;
  sort_order: number | null;
};

type SupabaseGalleryPhotoRow = {
  id: string;
  image_url: string;
  alt_text: string | null;
  album_id: string | null;
  album_label: string | null;
  is_featured: boolean | null;
  is_home_visible: boolean | null;
  sort_order: number | null;
};

function normalizeUniqueKey(value: string | number | null | undefined) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function mapSchedule(row: SupabaseScheduleRow): ServiceSchedule {
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    date: row.date_label,
    time: row.time_label,
    location: row.location || "",
    type: row.type || "Culto",
    recurring: Boolean(row.recurring),
    is_active: row.is_active,
    sort_order: row.sort_order || 0,
  };
}

function limitUniqueSchedules(schedules: ServiceSchedule[]) {
  const seenSchedules = new Set<string>();

  return schedules.filter((schedule) => {
    const key = [
      schedule.title,
      schedule.time,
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

function mapDevotional(row: SupabaseDevotionalRow): DevotionalData {
  return {
    id: row.id,
    label: row.label || "Devocional da Semana",
    title: row.title,
    verse: row.verse,
    reference: row.reference,
    shortText: row.short_text,
    fullText: row.full_text,
    theme: row.theme || "Confiança em Deus",
    readingLabel: row.reading_label || "Reflexão breve",
    is_active: row.is_active,
    published_at: row.published_at,
  };
}

function limitUniqueDevotionals(devotionals: DevotionalData[]) {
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

function mapBibleStudy(row: SupabaseBibleStudyRow): BibleStudyData {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    categoryLabel: row.category_label || "Estudo Bíblico",
    summary: row.summary,
    content: row.content,
    coverImageUrl: row.cover_image_url,
    authorName: row.author_name || "AD Ministério Missionário",
    isFeatured: Boolean(row.is_featured),
    isActive: row.is_active,
    publishedAt: row.published_at,
    sortOrder: row.sort_order || 0,
  };
}

function limitUniqueBibleStudies(studies: BibleStudyData[]) {
  const seenStudies = new Set<string>();

  return studies.filter((study) => {
    const key = normalizeUniqueKey(study.slug || study.title);
    if (seenStudies.has(key)) return false;
    seenStudies.add(key);
    return true;
  });
}

function mapPhoto(row: SupabaseGalleryPhotoRow): GalleryPhoto {
  return {
    id: row.id,
    src: row.image_url,
    alt: row.alt_text || "Foto da galeria",
    albumId: row.album_id || "geral",
    albumLabel: row.album_label || "Geral",
    isFeatured: Boolean(row.is_featured),
    isHomeVisible: row.is_home_visible !== false,
    sortOrder: row.sort_order || 0,
  };
}

function limitUniquePhotos(photos: GalleryPhoto[], limit = 20) {
  const seenPhotos = new Set<string>();

  return photos
    .filter((photo) => {
      const key = normalizeUniqueKey(photo.src);
      if (seenPhotos.has(key)) return false;
      seenPhotos.add(key);
      return true;
    })
    .slice(0, limit);
}

function isBrowserOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export async function fetchSiteSections() {
  if (!isSupabaseConfigured || isBrowserOffline()) return defaultSections;

  try {
    const rows = await listRows<SiteSection>(
      "site_sections",
      "select=*&is_active=eq.true&order=sort_order.asc",
    );

    const sections = { ...defaultSections };

    rows.forEach((row) => {
      sections[row.section_key] = {
        ...sections[row.section_key],
        ...row,
      };
    });

    return sections;
  } catch {
    return defaultSections;
  }
}

export async function fetchServiceSchedules() {
  if (!isSupabaseConfigured || isBrowserOffline()) return defaultSchedules;

  try {
    const rows = await listRows<SupabaseScheduleRow>(
      "service_schedules",
      "select=*&is_active=eq.true&order=sort_order.asc,title.asc",
    );

    const schedules = limitUniqueSchedules(rows.map(mapSchedule));
    return schedules.length ? schedules : defaultSchedules;
  } catch {
    return defaultSchedules;
  }
}

export async function fetchLatestDevotional() {
  if (!isSupabaseConfigured || isBrowserOffline()) return defaultDevotional;

  try {
    const rows = await listRows<SupabaseDevotionalRow>(
      "devotionals",
      "select=*&is_active=eq.true&order=published_at.desc,created_at.desc&limit=1",
    );

    return rows[0] ? mapDevotional(rows[0]) : defaultDevotional;
  } catch {
    return defaultDevotional;
  }
}

export async function fetchDevotionals() {
  if (!isSupabaseConfigured || isBrowserOffline()) return [defaultDevotional];

  try {
    const rows = await listRows<SupabaseDevotionalRow>(
      "devotionals",
      "select=*&is_active=eq.true&order=published_at.desc,created_at.desc",
    );

    const devotionals = limitUniqueDevotionals(rows.map(mapDevotional));
    return devotionals.length ? devotionals : [defaultDevotional];
  } catch {
    return [defaultDevotional];
  }
}

export async function fetchBibleStudies() {
  if (!isSupabaseConfigured || isBrowserOffline()) return defaultBibleStudies;

  try {
    const rows = await listRows<SupabaseBibleStudyRow>(
      "bible_studies",
      "select=*&is_active=eq.true&order=is_featured.desc,published_at.desc,sort_order.asc",
    );

    const studies = limitUniqueBibleStudies(rows.map(mapBibleStudy));
    return studies.length ? studies : defaultBibleStudies;
  } catch {
    return defaultBibleStudies;
  }
}

export async function fetchGalleryPhotos() {
  if (!isSupabaseConfigured || isBrowserOffline()) return defaultPhotos;

  try {
    const rows = await listRows<SupabaseGalleryPhotoRow>(
      "gallery_photos",
      "select=*&is_active=eq.true&order=sort_order.asc,created_at.desc",
    );

    const photos = limitUniquePhotos(rows.map(mapPhoto));
    return photos.length ? photos : defaultPhotos;
  } catch {
    return defaultPhotos;
  }
}

export async function createPrayerRequest(payload: PrayerRequestPayload) {
  if (!isSupabaseConfigured) {
    return { id: "local-only" };
  }

  await insertRowMinimal("prayer_requests", {
    name: payload.name?.trim() || null,
    message: payload.message.trim(),
  });

  return { id: "sent" };
}
