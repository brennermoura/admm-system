-- ADMM Estudos Biblicos
-- Rode este arquivo no SQL Editor do Supabase quando for ativar a nova area.

create extension if not exists pgcrypto;

create table if not exists public.bible_studies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  category_label text not null default 'Estudo Bíblico',
  category_slug text not null default 'estudo-biblico',
  summary text not null,
  content text not null,
  cover_image_url text,
  author_name text default 'AD Ministério Missionário',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  published_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_bible_studies_updated_at on public.bible_studies;
create trigger set_bible_studies_updated_at
before update on public.bible_studies
for each row execute function public.set_updated_at();

create index if not exists idx_bible_studies_active_published
on public.bible_studies (is_active, is_featured desc, published_at desc);

create index if not exists idx_bible_studies_category
on public.bible_studies (category_slug, is_active, published_at desc);

alter table public.bible_studies enable row level security;

drop policy if exists "Public can read active bible studies" on public.bible_studies;
create policy "Public can read active bible studies"
on public.bible_studies for select
to anon, authenticated
using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage bible studies" on public.bible_studies;
create policy "Authenticated can manage bible studies"
on public.bible_studies for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into public.site_sections (section_key, badge_label, title, subtitle, content, image_url, sort_order, is_active, metadata)
values (
  'studies',
  'Aprofunde a Palavra',
  'Estudos Bíblicos',
  'Textos para crescer no conhecimento da Palavra de Deus, fortalecer a fé e viver o evangelho no dia a dia.',
  null,
  null,
  5,
  true,
  null
)
on conflict (section_key) do update set
  badge_label = excluded.badge_label,
  title = excluded.title,
  subtitle = excluded.subtitle,
  content = excluded.content,
  image_url = coalesce(public.site_sections.image_url, excluded.image_url),
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

insert into public.bible_studies (
  title,
  slug,
  category_label,
  category_slug,
  summary,
  content,
  cover_image_url,
  author_name,
  is_featured,
  sort_order,
  published_at,
  is_active
)
values
  (
    'O que significa viver pela fé',
    'o-que-significa-viver-pela-fe',
    'Fundamentos da Fé',
    'fundamentos-da-fe',
    'Um estudo introdutório sobre a fé bíblica como confiança, obediência e caminhada diária com Deus.',
    '## Fé não é apenas sentimento

A fé bíblica não depende apenas do que sentimos. Ela nasce da confiança em Deus e se manifesta em uma vida que aprende a obedecer mesmo quando nem tudo está claro.

> Ora, a fé é o firme fundamento das coisas que se esperam e a prova das coisas que se não veem.

### Uma caminhada diária

Viver pela fé é entregar a Deus o caminho, ouvir a Palavra e permitir que ela molde decisões, relacionamentos e prioridades.

- Fé envolve confiança.
- Fé produz obediência.
- Fé permanece mesmo nos dias difíceis.

Quando caminhamos pela fé, aprendemos que Deus continua presente no processo, sustentando o coração e fortalecendo a esperança.',
    '/logo.png',
    'AD Ministério Missionário',
    true,
    1,
    now(),
    true
  ),
  (
    'A importância da oração na vida cristã',
    'a-importancia-da-oracao-na-vida-crista',
    'Vida Cristã',
    'vida-crista',
    'Uma reflexão bíblica sobre oração como relacionamento, dependência e comunhão com o Senhor.',
    '## Oração é comunhão

A oração não é apenas uma lista de pedidos. É encontro com Deus, conversa sincera e entrega do coração diante do Pai.

### Dependência do Senhor

Jesus ensinou seus discípulos a orar porque uma vida espiritual saudável precisa de comunhão constante.

- Ore com sinceridade.
- Ore com fé.
- Ore com perseverança.

A oração fortalece a igreja, consola o aflito e lembra ao coração que Deus ouve os seus filhos.',
    '/logo.png',
    'AD Ministério Missionário',
    false,
    2,
    now() - interval '1 day',
    true
  )
on conflict (slug) do nothing;
