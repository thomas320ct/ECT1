-- Supabase Storage for private course photographs (ECT Performance v2.9)
-- Run in the Supabase SQL Editor. Files are stored under <auth.uid()>/<course-id>/<page>.<ext>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('course-photos','course-photos',false,10485760,array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do update set public=false,file_size_limit=10485760,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/heic'];

drop policy if exists "Course photos: upload own files" on storage.objects;
create policy "Course photos: upload own files" on storage.objects for insert to authenticated
with check (bucket_id='course-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists "Course photos: read own files" on storage.objects;
create policy "Course photos: read own files" on storage.objects for select to authenticated
using (bucket_id='course-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);

drop policy if exists "Course photos: delete own files" on storage.objects;
create policy "Course photos: delete own files" on storage.objects for delete to authenticated
using (bucket_id='course-photos' and (storage.foldername(name))[1]=(select auth.uid())::text);
