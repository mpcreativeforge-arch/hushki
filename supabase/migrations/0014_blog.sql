-- Blog na přistávací stránce (hushki.cz/o-aplikaci). Číst může kdokoli (jen zveřejněné články),
-- psát jen e-maily ze seznamu blog_admins. Správce se přihlásí běžným účtem Supabase (e-mail + heslo).
create table if not exists public.blog_admins (email text primary key);
alter table public.blog_admins enable row level security; -- bez politik: seznam nikdo zvenku nečte

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  lang text not null default 'cs' check (lang in ('cs', 'en')),
  title text not null,
  excerpt text not null default '',
  body text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.blog_posts enable row level security;

create or replace function public.is_blog_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.blog_admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;
grant execute on function public.is_blog_admin() to anon, authenticated;

drop policy if exists blog_read on public.blog_posts;
create policy blog_read on public.blog_posts for select using (published or public.is_blog_admin());
drop policy if exists blog_write on public.blog_posts;
create policy blog_write on public.blog_posts for all to authenticated
  using (public.is_blog_admin()) with check (public.is_blog_admin());

grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;

-- Správce blogu (doplň Petrův e-mail a spusť):
-- insert into public.blog_admins (email) values ('petr@example.com');
