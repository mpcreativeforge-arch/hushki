-- Fotka autora na webu (blog/author.jpg): správce blogu ji může přepsat (upsert potřebuje select + update).
drop policy if exists blog_img_select on storage.objects;
create policy blog_img_select on storage.objects for select to authenticated
  using (bucket_id = 'blog' and public.is_blog_admin());
drop policy if exists blog_img_update on storage.objects;
create policy blog_img_update on storage.objects for update to authenticated
  using (bucket_id = 'blog' and public.is_blog_admin()) with check (bucket_id = 'blog' and public.is_blog_admin());
