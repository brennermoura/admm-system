begin;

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

update public.gallery_photos
set is_featured = false
where id in (
  select id
  from (
    select
      id,
      row_number() over (order by sort_order asc, created_at asc, id asc) as featured_index
    from public.gallery_photos
    where is_featured = true
  ) featured
  where featured_index > 2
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

commit;

select 'service_schedules' as table_name, count(*) as total from public.service_schedules
union all
select 'devotionals' as table_name, count(*) as total from public.devotionals
union all
select 'gallery_photos' as table_name, count(*) as total from public.gallery_photos;
