-- Obrázky v článcích blogu: veřejný bucket „blog“, nahrávat a mazat smí jen správci blogu (0014_blog.sql).
insert into storage.buckets (id, name, public) values ('blog', 'blog', true) on conflict (id) do nothing;

drop policy if exists blog_img_insert on storage.objects;
create policy blog_img_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'blog' and public.is_blog_admin());
drop policy if exists blog_img_delete on storage.objects;
create policy blog_img_delete on storage.objects for delete to authenticated
  using (bucket_id = 'blog' and public.is_blog_admin());
