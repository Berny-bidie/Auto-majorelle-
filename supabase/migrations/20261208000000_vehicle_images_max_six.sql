-- Enforce the vehicle image cap in PostgreSQL as a final guard, in addition to
-- client and API validation. Existing rows over the limit would make this fail,
-- so trim them deterministically before adding the constraint.
update public.vehicles
set images = (
  select coalesce(jsonb_agg(image order by ordinality), '[]'::jsonb)
  from jsonb_array_elements(images) with ordinality as item(image, ordinality)
  where ordinality <= 6
)
where jsonb_typeof(images) = 'array'
  and jsonb_array_length(images) > 6;

alter table public.vehicles
  add constraint vehicles_images_max_six
  check (jsonb_typeof(images) = 'array' and jsonb_array_length(images) <= 6);
