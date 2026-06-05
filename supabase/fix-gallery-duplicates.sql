begin;

delete from public.gallery_photos
where id in (
  select id
  from (
    select
      id,
      row_number() over (
        partition by image_url, coalesce(alt_text, ''), coalesce(album_label, ''), sort_order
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

create unique index if not exists idx_gallery_photos_unique_content
on public.gallery_photos (image_url, (coalesce(alt_text, '')), (coalesce(album_label, '')), sort_order);

commit;

select
  count(*) as total_photos,
  count(*) filter (where is_active = true) as active_photos,
  count(*) filter (where is_featured = true) as featured_photos
from public.gallery_photos;
