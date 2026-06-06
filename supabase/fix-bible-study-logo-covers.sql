-- Remove a logo como capa dos estudos biblicos.
-- Depois disso, o site usa a imagem real de fallback ate o admin enviar uma capa propria.

update public.bible_studies
set cover_image_url = null
where cover_image_url = '/logo.png';
