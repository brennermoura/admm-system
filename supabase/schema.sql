-- ADMM dynamic site schema for Supabase
-- Cole este arquivo no SQL Editor do Supabase e execute uma vez.

create extension if not exists pgcrypto;

create table if not exists public.site_sections (
  id uuid primary key default gen_random_uuid(),
  section_key text not null unique,
  badge_label text,
  title text not null,
  subtitle text,
  content text,
  image_url text,
  metadata jsonb,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.service_schedules (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  date_label text not null,
  time_label text not null,
  location text,
  type text not null default 'Culto',
  recurring boolean not null default true,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.devotionals (
  id uuid primary key default gen_random_uuid(),
  label text default 'Devocional da Semana',
  title text not null,
  verse text not null,
  reference text not null,
  short_text text not null,
  full_text text not null,
  theme text default 'Confiança em Deus',
  reading_label text default 'Reflexão breve',
  cover_image_url text,
  is_active boolean not null default true,
  published_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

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

create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt_text text,
  album_id text default 'geral',
  album_label text default 'Geral',
  is_featured boolean not null default false,
  is_home_visible boolean not null default true,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  name text,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users
    where auth.users.id = auth.uid()
      and coalesce(auth.users.raw_app_meta_data->>'role', '') = 'admin'
  );
$$;

drop trigger if exists set_site_sections_updated_at on public.site_sections;
create trigger set_site_sections_updated_at
before update on public.site_sections
for each row execute function public.set_updated_at();

drop trigger if exists set_service_schedules_updated_at on public.service_schedules;
create trigger set_service_schedules_updated_at
before update on public.service_schedules
for each row execute function public.set_updated_at();

drop trigger if exists set_devotionals_updated_at on public.devotionals;
create trigger set_devotionals_updated_at
before update on public.devotionals
for each row execute function public.set_updated_at();

drop trigger if exists set_bible_studies_updated_at on public.bible_studies;
create trigger set_bible_studies_updated_at
before update on public.bible_studies
for each row execute function public.set_updated_at();

drop trigger if exists set_gallery_photos_updated_at on public.gallery_photos;
create trigger set_gallery_photos_updated_at
before update on public.gallery_photos
for each row execute function public.set_updated_at();

drop trigger if exists set_prayer_requests_updated_at on public.prayer_requests;
create trigger set_prayer_requests_updated_at
before update on public.prayer_requests
for each row execute function public.set_updated_at();

create index if not exists idx_site_sections_active_order on public.site_sections (is_active, sort_order);
create index if not exists idx_service_schedules_active_order on public.service_schedules (is_active, sort_order);
create index if not exists idx_devotionals_active_published on public.devotionals (is_active, published_at desc);
create index if not exists idx_bible_studies_active_published on public.bible_studies (is_active, is_featured desc, published_at desc);
create index if not exists idx_bible_studies_category on public.bible_studies (category_slug, is_active, published_at desc);
create index if not exists idx_gallery_photos_active_order on public.gallery_photos (is_active, sort_order);
create index if not exists idx_prayer_requests_created_at on public.prayer_requests (created_at desc);

delete from public.service_schedules
where id in (
  select id
  from (
    select
      id,
      row_number() over (
        partition by
          lower(title),
          lower(time_label),
          lower(coalesce(location, '')),
          lower(coalesce(type, ''))
        order by created_at desc, id desc
      ) as duplicate_index
    from public.service_schedules
  ) duplicates
  where duplicate_index > 1
);

delete from public.devotionals
where id in (
  select id
  from (
    select
      id,
      row_number() over (
        partition by
          lower(title),
          lower(verse),
          lower(reference)
        order by created_at desc, id desc
      ) as duplicate_index
    from public.devotionals
  ) duplicates
  where duplicate_index > 1
);

delete from public.gallery_photos
where id in (
  select id
  from (
    select
      id,
      row_number() over (
        partition by image_url
        order by created_at asc, id asc
      ) as duplicate_index
    from public.gallery_photos
  ) duplicates
  where duplicate_index > 1
);

drop index if exists public.idx_service_schedules_unique_content;
drop index if exists public.idx_gallery_photos_unique_content;

create unique index idx_service_schedules_unique_content
on public.service_schedules (
  lower(title),
  lower(time_label),
  lower(coalesce(location, '')),
  lower(coalesce(type, ''))
);

create unique index if not exists idx_devotionals_unique_content
on public.devotionals (
  lower(title),
  lower(verse),
  lower(reference)
);

create unique index idx_gallery_photos_unique_content
on public.gallery_photos (image_url);

alter table public.site_sections enable row level security;
alter table public.service_schedules enable row level security;
alter table public.devotionals enable row level security;
alter table public.bible_studies enable row level security;
alter table public.gallery_photos enable row level security;
alter table public.prayer_requests enable row level security;

drop policy if exists "Public can read active site sections" on public.site_sections;
create policy "Public can read active site sections"
on public.site_sections for select
to anon, authenticated
using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage site sections" on public.site_sections;
create policy "Authenticated can manage site sections"
on public.site_sections for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Public can read active schedules" on public.service_schedules;
create policy "Public can read active schedules"
on public.service_schedules for select
to anon, authenticated
using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage schedules" on public.service_schedules;
create policy "Authenticated can manage schedules"
on public.service_schedules for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Public can read active devotionals" on public.devotionals;
create policy "Public can read active devotionals"
on public.devotionals for select
to anon, authenticated
using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage devotionals" on public.devotionals;
create policy "Authenticated can manage devotionals"
on public.devotionals for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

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

drop policy if exists "Public can read active gallery photos" on public.gallery_photos;
create policy "Public can read active gallery photos"
on public.gallery_photos for select
to anon, authenticated
using (is_active = true or auth.role() = 'authenticated');

drop policy if exists "Authenticated can manage gallery photos" on public.gallery_photos;
create policy "Authenticated can manage gallery photos"
on public.gallery_photos for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Anyone can create prayer requests" on public.prayer_requests;
create policy "Anyone can create prayer requests"
on public.prayer_requests for insert
to anon, authenticated
with check (
  message is not null
  and length(trim(message)) > 0
  and coalesce(status, 'new') = 'new'
);

drop policy if exists "Authenticated can manage prayer requests" on public.prayer_requests;
create policy "Authenticated can manage prayer requests"
on public.prayer_requests for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

insert into public.site_sections (section_key, badge_label, title, subtitle, content, image_url, sort_order, is_active, metadata)
values
  ('hero', 'Duque de Caxias, RJ', 'Assembleia de Deus', 'Ministério Missionário', 'Uma igreja pentecostal, bíblica e missionária, reunindo famílias em adoração, oração e compromisso com o evangelho de Jesus Cristo.', null, 1, true, null),
  ('events', 'Fique por dentro', 'Programação e Eventos', 'Participe dos nossos cultos, eventos e atividades. Há sempre algo especial acontecendo na nossa igreja para você e sua família.', null, null, 2, true, null),
  ('gallery', 'Nossos momentos', 'Galeria de Fotos', 'Reviva os momentos especiais da nossa comunidade. Nossas fotos contam a história de vidas transformadas e de uma igreja que cresce em amor e unidade.', null, null, 3, true, null),
  ('devotional', 'Reflexão bíblica', 'Devocional', 'Uma palavra para fortalecer sua fé e lembrar que Deus continua presente no meio da caminhada.', null, null, 4, true, null),
  ('studies', 'Aprofunde a Palavra', 'Estudos Bíblicos', 'Textos para crescer no conhecimento da Palavra de Deus, fortalecer a fé e viver o evangelho no dia a dia.', null, null, 5, true, null),
  ('contact', 'Estamos aqui para orar por você', 'Pedido de Oração', 'Compartilhe seu pedido conosco. Nossa equipe pastoral estará intercedendo por você e sua família com cuidado, fé e discrição.', null, null, 6, true, null),
  ('footer', null, 'Ministério Missionário', 'Assembleia de Deus', 'Uma igreja em adoração, oração e missão, anunciando o evangelho de Jesus Cristo em Duque de Caxias.', null, 7, true, '{"address":"Rua Tulipas, 23 QD 07, Parque Chuno, Jardim Primavera\nDuque de Caxias - RJ.","phone":"(21) 98637-3277","emails":["contatos@admm.com.br","pastor-reginaldo@admm.com.br"],"facebook":"https://facebook.com/assembleiadedeusministeriomissionario","instagram":"https://instagram.com/administeriomissionario"}'::jsonb)
on conflict (section_key) do update set
  badge_label = excluded.badge_label,
  title = excluded.title,
  subtitle = excluded.subtitle,
  content = excluded.content,
  image_url = coalesce(public.site_sections.image_url, excluded.image_url),
  sort_order = excluded.sort_order,
  is_active = excluded.is_active,
  metadata = excluded.metadata;

insert into public.service_schedules (title, description, date_label, time_label, location, type, recurring, sort_order, is_active)
values
  ('Escola Bíblica Dominical', 'Estudo profundo da Palavra de Deus para todas as idades.', 'Todos os domingos', '9h - 10:30h', 'Salas de Aula', 'Ensino', true, 1, true),
  ('Culto de Adoração', 'Um culto voltado a adorar ao Senhor pelas vitórias e livramentos da semana.', 'Todos os domingos', '19h - 21h', 'Templo Principal', 'Culto', true, 2, true),
  ('Santa Ceia', 'Um culto voltado a adorar ao Senhor com ministração da Santa Ceia e campanha social.', 'Todo 1º domingo', '19h - 21h', 'Templo Principal', 'Celebração', true, 3, true),
  ('Culto de Missões', 'Um culto dedicado à Grande Comissão, relatórios missionários e consagração de vidas para o campo.', 'Todo 4º domingo', '19h - 21h', 'Templo Principal', 'Culto', true, 4, true),
  ('Culto de Oração', 'Momento especial de oração e busca pela presença de Deus.', 'Todas as segundas', '19h - 21h', 'Templo Principal', 'Oração', true, 5, true),
  ('Ensaio dos Departamentos (Feminino e Infantil)', 'Preparo e ensaio de louvores para as equipes do Departamento Feminino e do Departamento Infantil.', 'Toda terça', '19h - 21h', 'Salas de Ensaio', 'Ensaio', true, 6, true),
  ('Culto de Membros', 'Um momento especial de comunhão, onde unimos oração e clamor, e definimos juntos os rumos da nossa igreja.', 'Todas as quartas', '19h - 21h', 'Templo Principal', 'Culto', false, 7, true),
  ('Culto de Libertação', 'Culto voltado à oração e clamor pela vida dos membros e da família e vizinhança.', 'Todas as sextas', '19h - 21h', 'Templo Principal', 'Culto', false, 8, true),
  ('Culto de Consagração', 'Um momento de entrega total para dedicar vidas, projetos e o futuro ao Senhor.', 'Todos os sábados', '8h - 10h', 'Templo Principal', 'Culto', false, 9, true)
on conflict do nothing;

insert into public.devotionals (label, title, verse, reference, short_text, full_text, theme, reading_label, published_at, is_active)
values (
  'Devocional da Semana',
  'Deus continua cuidando do caminho',
  'Entrega o teu caminho ao Senhor; confia nele, e ele tudo fará.',
  'Salmos 37:5',
  'Nem sempre conseguimos entender o tempo, as pausas e os processos. Mas a fé nos lembra que Deus não perdeu o controle da história.',
  'Nem sempre conseguimos entender o tempo, as pausas e os processos. Mas a fé nos lembra que Deus não perdeu o controle da história.

Entregar o caminho ao Senhor não é desistir de caminhar. É reconhecer que existe uma direção maior do que a nossa pressa, uma sabedoria maior do que os nossos planos e um cuidado mais profundo do que aquilo que conseguimos perceber.

Há dias em que tudo parece silencioso. Mesmo assim, Deus continua trabalhando. Ele cuida dos detalhes, sustenta o coração cansado e renova a esperança quando os olhos ainda não conseguem ver saída.

Hoje, descanse nessa verdade: o Senhor conhece o seu caminho. Confie, ore e siga. O mesmo Deus que começou a boa obra também é fiel para completá-la.',
  'Confiança em Deus',
  'Reflexão breve',
  now(),
  true
)
on conflict do nothing;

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

insert into public.gallery_photos (image_url, alt_text, album_id, album_label, is_featured, is_home_visible, sort_order, is_active)
values
  ('/upload/01.jpg', 'Foto da galeria 1', 'cultos', 'Cultos', true, true, 1, true),
  ('/upload/02.jpg', 'Foto da galeria 2', 'comunhao', 'Comunhão', false, true, 2, true),
  ('/upload/03.jpg', 'Foto da galeria 3', 'eventos', 'Eventos', false, true, 3, true),
  ('/upload/04.jpg', 'Foto da galeria 4', 'eventos', 'Eventos', false, true, 4, true),
  ('/upload/05.jpg', 'Foto da galeria 5', 'comunhao', 'Comunhão', false, true, 5, true),
  ('/upload/10.jpg', 'Foto da galeria 6', 'eventos', 'Eventos', true, true, 6, true),
  ('/upload/07.jpg', 'Foto da galeria 7', 'cultos', 'Cultos', false, true, 7, true),
  ('/upload/08.jpg', 'Foto da galeria 8', 'comunhao', 'Comunhão', false, true, 8, true),
  ('/upload/09.jpg', 'Foto da galeria 9', 'cultos', 'Cultos', false, true, 9, true),
  ('/upload/10.jpg', 'Foto da galeria 10', 'eventos', 'Eventos', false, true, 10, true)
on conflict do nothing;
