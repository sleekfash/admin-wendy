-- Private customer inspiration uploads. Product catalogue photos remain bundled
-- in the application and do not depend on this bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('customer-design-references', 'customer-design-references', false, 5242880,
        array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
