// Blog přistávací stránky. Se Supabase čte a píše tabulku blog_posts (0014_blog.sql),
// bez konfigurace běží demo: články se ukládají jen v tomto prohlížeči.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface Post {
  id: string; slug: string; lang: 'cs' | 'en'; title: string; excerpt: string; body: string;
  published: boolean; created_at: string;
}
export type Draft = Omit<Post, 'id' | 'created_at' | 'slug'> & { id?: string };

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const sb: SupabaseClient | null = URL && KEY ? createClient(URL, KEY, { auth: { storageKey: 'hushki.blog-auth' } }) : null;
export const blogDemo = !sb;

const DEMO_KEY = 'hushki.blog-demo';
const demoPosts = (): Post[] => {
  try { const s = localStorage.getItem(DEMO_KEY); if (s) return JSON.parse(s); } catch { /* */ }
  return [{
    id: 'demo', slug: 'proc-vzniklo-hushki', lang: 'cs', published: true, created_at: new Date().toISOString(),
    title: 'Proč vzniklo Hushki',
    excerpt: 'Ukázkový článek. Skutečné články sem Petr přidá po přihlášení.',
    body: 'Tohle je ukázkový článek, aby bylo vidět, jak blog vypadá.\n\nSkutečné články sem Petr přidá po přihlášení do správy blogu.',
  }];
};
const saveDemo = (list: Post[]) => localStorage.setItem(DEMO_KEY, JSON.stringify(list));

export function slugify(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'clanek';
}

/** Zveřejněné články (správci vidí i koncepty). */
export async function listPosts(): Promise<Post[]> {
  if (!sb) return demoPosts().sort((a, b) => b.created_at.localeCompare(a.created_at));
  const { data, error } = await sb.from('blog_posts').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return data as Post[];
}

export async function savePost(d: Draft): Promise<void> {
  if (!sb) {
    const list = demoPosts();
    const i = list.findIndex((p) => p.id === d.id);
    if (i >= 0) list[i] = { ...list[i], ...d } as Post;
    else list.unshift({ ...d, id: crypto.randomUUID(), slug: slugify(d.title), created_at: new Date().toISOString() });
    return saveDemo(list);
  }
  const row = { lang: d.lang, title: d.title, excerpt: d.excerpt, body: d.body, published: d.published, updated_at: new Date().toISOString() };
  const { error } = d.id
    ? await sb.from('blog_posts').update(row).eq('id', d.id)
    : await sb.from('blog_posts').insert({ ...row, slug: `${slugify(d.title)}-${Date.now().toString(36).slice(-4)}` });
  if (error) throw error;
}

export async function deletePost(id: string): Promise<void> {
  if (!sb) return saveDemo(demoPosts().filter((p) => p.id !== id));
  const { error } = await sb.from('blog_posts').delete().eq('id', id);
  if (error) throw error;
}

/** Zmenší fotku (max 1600 px) a nahraje ji; vrátí veřejnou adresu. V demu vrátí data URL. */
export async function uploadImage(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  // fotky jako JPEG, obrázky s průhledností (PNG, WebP…) jako WebP, ať nemají černé pozadí
  const type = file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
  if (!sb) return c.toDataURL(type, 0.8);
  const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('img'))), type, 0.85));
  const ext = blob.type.split('/')[1] ?? 'jpg';
  const path = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
  const { error } = await sb.storage.from('blog').upload(path, blob, { contentType: blob.type });
  if (error) throw error;
  return sb.storage.from('blog').getPublicUrl(path).data.publicUrl;
}

// Fotka autora (sekce O nás) --------------------------------------------------
const AUTHOR_DEMO = 'hushki.blog-demo-author';
/** Adresa fotky autora; null = zatím žádná (v demu). */
export function authorPhotoUrl(): string | null {
  if (!sb) return localStorage.getItem(AUTHOR_DEMO);
  return sb.storage.from('blog').getPublicUrl('author.jpg').data.publicUrl + `?v=${localStorage.getItem('hushki.author-v') ?? ''}`;
}
export async function saveAuthorPhoto(canvas: HTMLCanvasElement): Promise<void> {
  if (!sb) { localStorage.setItem(AUTHOR_DEMO, canvas.toDataURL('image/jpeg', 0.85)); return; }
  const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('img'))), 'image/jpeg', 0.88));
  const { error } = await sb.storage.from('blog').upload('author.jpg', blob, { contentType: 'image/jpeg', upsert: true, cacheControl: '60' });
  if (error) throw error;
  localStorage.setItem('hushki.author-v', Date.now().toString(36));
}

/** Obrázek v textu článku je samostatný řádek ve tvaru ![popis](adresa). */
export const IMG_RE = /^!\[(.*?)\]\((\S+)\)$/;
export const firstImage = (body: string) => body.split(/\n\s*\n/).map((b) => b.trim().match(IMG_RE)).find(Boolean)?.[2];

// Přihlášení správce ------------------------------------------------------------
export async function currentAdmin(): Promise<string | null> {
  if (!sb) return localStorage.getItem('hushki.blog-demo-admin');
  const { data } = await sb.auth.getSession();
  const email = data.session?.user.email ?? null;
  if (!email) return null;
  const { data: ok } = await sb.rpc('is_blog_admin');
  return ok ? email : null;
}

export async function login(email: string, password: string): Promise<string> {
  if (!sb) { localStorage.setItem('hushki.blog-demo-admin', email); return email; }
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
  const who = await currentAdmin();
  if (!who) { await sb.auth.signOut(); throw new Error('not-admin'); }
  return who;
}

export async function logout() {
  if (!sb) return localStorage.removeItem('hushki.blog-demo-admin');
  await sb.auth.signOut();
}

/** Zapomenuté heslo: e-mail s odkazem vede do aplikace (stejný účet), tam se nastaví nové heslo. */
export async function resetPassword(email: string) {
  if (!sb) return;
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/' });
  if (error) throw error;
}

export async function changePassword(password: string) {
  if (!sb) return;
  const { error } = await sb.auth.updateUser({ password });
  if (error) throw error;
}
