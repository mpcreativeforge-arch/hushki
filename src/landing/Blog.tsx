// Blog: náhled na hlavní stránce, seznam článků, článek a správa pro přihlášeného správce (#admin).
import { useEffect, useRef, useState, type FormEvent, type ReactElement } from 'react';
import { getLang, t, useLang } from '../lib/i18n';
import { AuthorPhotoEditor } from './AuthorPhoto';
import { blogDemo, changePassword, currentAdmin, deletePost, listPosts, firstImage, IMG_RE, login, logout, resetPassword, savePost, uploadImage, type Draft, type Post } from './blog';
import { Icon } from '../components/Icons';

const fmt = (iso: string) => new Date(iso).toLocaleDateString(getLang() === 'en' ? 'en-GB' : 'cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' });

function usePosts(all = false) {
  const lang = useLang();
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => { listPosts().then(setPosts).catch(() => setPosts([])); }, [tick]);
  // Zveřejněné články v obou verzích; články v aktuálním jazyce jsou první.
  const shown = posts && (all ? posts : posts.filter((p) => p.published).sort((a, b) => Number(b.lang === lang) - Number(a.lang === lang)));
  return { posts: shown, reload: () => setTick((n) => n + 1) };
}

const Card = ({ p }: { p: Post }) => (
  <a className="lp-post-card" href={`#blog/${p.slug}`}>
    {firstImage(p.body) && <img className="lp-post-thumb" src={firstImage(p.body)} alt="" loading="lazy" />}
    <span className="lp-note">{fmt(p.created_at)}{p.lang !== getLang() && (p.lang === 'cs' ? t(' · česky', ' · in Czech') : t(' · anglicky', ' · in English'))}</span>
    <h3>{p.title}</h3>
    {p.excerpt && <p>{p.excerpt}</p>}
  </a>
);

const Empty = () => <p className="lp-note">{t('Brzy tu najdete první články.', 'First articles coming soon.')}</p>;

export function BlogTeaser() {
  const { posts } = usePosts();
  if (!posts) return null;
  if (!posts.length) return <Empty />;
  return (
    <>
      <div className="lp-posts">{posts.slice(0, 3).map((p) => <Card key={p.id} p={p} />)}</div>
      {posts.length > 3 && <p className="lp-center"><a className="lp-btn ghost" href="#blog">{t('Všechny články', 'All articles')}</a></p>}
    </>
  );
}

export function BlogList() {
  const { posts } = usePosts();
  return (
    <section className="lp-sec">
      <h1>Blog</h1>
      {posts && (posts.length ? <div className="lp-posts">{posts.map((p) => <Card key={p.id} p={p} />)}</div> : <Empty />)}
    </section>
  );
}

/** Odkazy v odstavci: [text](https://…) nebo holá adresa https://… */
const LINK_RE = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s]+)/g;
function Inline({ text }: { text: string }) {
  const out: (string | ReactElement)[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    out.push(text.slice(last, m.index));
    const href = m[2] ?? m[3];
    out.push(<a key={m.index} href={href} target="_blank" rel="noopener noreferrer">{m[1] ?? href}</a>);
    last = m.index! + m[0].length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
}

/** Samostatný řádek s odkazem na YouTube se zobrazí jako přehrávač. */
const YT_RE = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:\S*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})\S*$/;

/** Text článku: odstavce oddělené prázdným řádkem, „## “ = nadpis, ![popis](adresa) = obrázek. */
const Body = ({ text }: { text: string }) => (
  <>{text.split(/\n\s*\n/).map((raw, i) => {
    const b = raw.trim();
    const img = b.match(IMG_RE);
    if (img) return <img key={i} className="lp-post-img" src={img[2]} alt={img[1]} loading="lazy" />;
    const yt = b.match(YT_RE);
    if (yt) return (
      <div key={i} className="lp-video">
        <iframe src={`https://www.youtube-nocookie.com/embed/${yt[1]}`} title="YouTube" loading="lazy" allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
      </div>
    );
    return b.startsWith('## ') ? <h2 key={i}>{b.slice(3)}</h2> : <p key={i}><Inline text={b} /></p>;
  })}</>
);

export function BlogPost({ slug }: { slug: string }) {
  const [posts, setPosts] = useState<Post[] | null>(null);
  useEffect(() => { listPosts().then(setPosts).catch(() => setPosts([])); }, []);
  const p = posts?.find((x) => x.slug === slug);
  useEffect(() => { if (p) document.title = `${p.title} · Hushki`; }, [p]);
  if (!posts) return null;
  return (
    <article className="lp-sec lp-doc">
      <a href="#blog" className="lp-back">← Blog</a>
      {p ? <><h1>{p.title}</h1><p className="lp-note">{fmt(p.created_at)}</p><Body text={p.body} /></>
        : <p>{t('Článek nebyl nalezen.', 'Article not found.')}</p>}
    </article>
  );
}

// Správa blogu -----------------------------------------------------------------
const empty = (): Draft => ({ title: '', excerpt: '', body: '', lang: getLang(), published: true });

export function BlogAdmin() {
  const [admin, setAdmin] = useState<string | null | undefined>(undefined);
  useEffect(() => { currentAdmin().then(setAdmin).catch(() => setAdmin(null)); }, []);
  if (admin === undefined) return null;
  return admin ? <Editor email={admin} onLogout={() => logout().then(() => setAdmin(null))} /> : <Login onIn={setAdmin} />;
}

function Login({ onIn }: { onIn: (e: string) => void }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const forgot = async () => {
    if (!/\S+@\S+/.test(email)) return setErr(t('Nejdřív vyplň e-mail.', 'Fill in your e-mail first.'));
    setErr('');
    try { await resetPassword(email); setSent(true); } catch { setErr(t('E-mail se nepodařilo odeslat. Zkus to za chvíli.', 'Could not send the e-mail. Try again shortly.')); }
  };
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { onIn(await login(email, pass)); } catch (x) {
      setErr((x as Error).message === 'not-admin'
        ? t('Tento účet nemá přístup ke správě blogu.', 'This account cannot manage the blog.')
        : t('Špatný e-mail nebo heslo.', 'Wrong e-mail or password.'));
    } finally { setBusy(false); }
  };
  return (
    <section className="lp-sec lp-admin">
      <h1>{t('Správa blogu', 'Blog admin')}</h1>
      {blogDemo && <p className="lp-note">{t('Demo: bez serveru se články ukládají jen v tomto prohlížeči.', 'Demo: without a server, articles are saved in this browser only.')}</p>}
      <form onSubmit={submit} className="lp-form">
        <label>E-mail<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></label>
        <label>{t('Heslo', 'Password')}<input type="password" required={!blogDemo} value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="current-password" /></label>
        {err && <p className="lp-err">{err}</p>}
        <button className="lp-btn primary" disabled={busy}>{t('Přihlásit', 'Sign in')}</button>
        {!blogDemo && <p><button type="button" className="lp-link" onClick={forgot}>{t('Zapomenuté heslo?', 'Forgot password?')}</button></p>}
        {sent && <p className="lp-ok">{t('Poslali jsme ti e-mail s odkazem. Otevře aplikaci Hushki, kde si nastavíš nové heslo. Pak se tady přihlas novým heslem.',
          'We sent you an e-mail with a link. It opens the Hushki app, where you set a new password. Then sign in here with it.')}</p>}
      </form>
    </section>
  );
}

function Editor({ email, onLogout }: { email: string; onLogout: () => void }) {
  const { posts, reload } = usePosts(true);
  const [d, setD] = useState<Draft | null>(null);
  const [msg, setMsg] = useState('');
  const [pw, setPw] = useState('');
  const [uploading, setUploading] = useState(false);
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const addImage = async (file?: File) => {
    if (!file || !d) return;
    setUploading(true); setMsg('');
    try {
      const url = await uploadImage(file);
      const pos = bodyRef.current?.selectionEnd ?? d.body.length;
      const tag = `\n\n![](${url})\n\n`;
      set('body', (d.body.slice(0, pos) + tag + d.body.slice(pos)).replace(/^\n+/, ''));
    } catch { setMsg(t('Obrázek se nepodařilo nahrát.', 'Could not upload the image.')); }
    finally { setUploading(false); }
  };
  /** Obrázky vložené v textu: náhled s tlačítky Odebrat a Vyměnit. */
  const images = d ? d.body.split(/\n\s*\n/).map((b) => b.trim().match(IMG_RE)?.[0]).filter((x): x is string => !!x) : [];
  const removeImage = (tag: string) => setD((x) => x && { ...x, body: x.body.split(tag).join('').replace(/\n{3,}/g, '\n\n').trim() });
  const replaceImage = async (tag: string, file?: File) => {
    if (!file) return;
    setUploading(true); setMsg('');
    try {
      const url = await uploadImage(file);
      setD((x) => x && { ...x, body: x.body.split(tag).join(`![](${url})`) });
    } catch { setMsg(t('Obrázek se nepodařilo nahrát.', 'Could not upload the image.')); }
    finally { setUploading(false); }
  };
  const addLink = () => {
    if (!d) return;
    const url = prompt(t('Adresa odkazu (https://…)', 'Link address (https://…)'), 'https://');
    if (!url || !/^https?:\/\/\S+$/.test(url)) return;
    const label = prompt(t('Text odkazu', 'Link text'), '') || url;
    const pos = bodyRef.current?.selectionEnd ?? d.body.length;
    set('body', d.body.slice(0, pos) + `[${label}](${url})` + d.body.slice(pos));
  };
  const set = (k: keyof Draft, v: string | boolean) => setD((x) => x && { ...x, [k]: v });
  const save = async (e: FormEvent) => {
    e.preventDefault(); if (!d) return;
    try { await savePost(d); setD(null); setMsg(t('Uloženo.', 'Saved.')); reload(); } catch { setMsg(t('Uložení se nepovedlo.', 'Saving failed.')); }
  };
  const del = async (p: Post) => {
    if (!confirm(t(`Smazat článek „${p.title}“?`, `Delete “${p.title}”?`))) return;
    await deletePost(p.id).catch(() => setMsg(t('Smazání se nepovedlo.', 'Delete failed.'))); reload();
  };
  const newPw = async (e: FormEvent) => {
    e.preventDefault();
    try { await changePassword(pw); setPw(''); setMsg(t('Heslo změněno.', 'Password changed.')); } catch { setMsg(t('Heslo se nepodařilo změnit (aspoň 8 znaků).', 'Could not change the password (8+ characters).')); }
  };

  if (d) return (
    <section className="lp-sec lp-admin">
      <h1>{d.id ? t('Upravit článek', 'Edit article') : t('Nový článek', 'New article')}</h1>
      <form onSubmit={save} className="lp-form">
        <label>{t('Nadpis', 'Title')}<input required value={d.title} onChange={(e) => set('title', e.target.value)} /></label>
        <label>{t('Perex (krátký úvod)', 'Excerpt')}<textarea rows={2} value={d.excerpt} onChange={(e) => set('excerpt', e.target.value)} /></label>
        <label>{t('Text (odstavce odděl prázdným řádkem, „## “ na začátku = nadpis; obrázek a odkaz se vloží tam, kde je kurzor; odkaz na YouTube na samostatném řádku = přehrávač)', 'Text (blank line between paragraphs, “## ” = heading; images and links go where the cursor is; a YouTube link on its own line = video player)')}
          <textarea ref={bodyRef} rows={14} required value={d.body} onChange={(e) => set('body', e.target.value)} /></label>
        {images.length > 0 && (
          <div className="lp-imgs">
            {images.map((tag, i) => (
              <div key={tag + i} className="lp-img-item">
                <img src={tag.match(IMG_RE)![2]} alt="" />
                <div className="lp-row">
                  <label className="lp-link">{t('Vyměnit', 'Replace')}
                    <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => { replaceImage(tag, e.target.files?.[0]); e.target.value = ''; }} />
                  </label>
                  <button type="button" className="lp-link danger" onClick={() => removeImage(tag)}>{t('Odebrat', 'Remove')}</button>
                </div>
              </div>
            ))}
          </div>
        )}
        <label className="lp-btn ghost lp-upload">
          {uploading ? t('Nahrávám…', 'Uploading…') : <><Icon name="image" /> {t('Přidat obrázek', 'Add image')}</>}
          <input type="file" accept="image/*" hidden disabled={uploading} onChange={(e) => { addImage(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <button type="button" className="lp-btn ghost lp-upload" onClick={addLink}><Icon name="link" /> {t('Přidat odkaz', 'Add link')}</button>
        {msg && <p className="lp-err">{msg}</p>}
        <div className="lp-row">
          <label className="lp-inline">{t('Jazyk', 'Language')}
            <select value={d.lang} onChange={(e) => set('lang', e.target.value)}><option value="cs">Čeština</option><option value="en">English</option></select></label>
          <label className="lp-inline"><input type="checkbox" checked={d.published} onChange={(e) => set('published', e.target.checked)} /> {t('Zveřejnit', 'Published')}</label>
        </div>
        <div className="lp-row">
          <button className="lp-btn primary">{t('Uložit', 'Save')}</button>
          <button type="button" className="lp-btn ghost" onClick={() => setD(null)}>{t('Zpět', 'Back')}</button>
        </div>
      </form>
    </section>
  );

  return (
    <section className="lp-sec lp-admin">
      <h1>{t('Správa blogu', 'Blog admin')}</h1>
      <p className="lp-note">{email} · <button className="lp-link" onClick={onLogout}>{t('Odhlásit', 'Sign out')}</button></p>
      {msg && <p className="lp-ok">{msg}</p>}
      <button className="lp-btn primary" onClick={() => { setMsg(''); setD(empty()); }}>{t('+ Nový článek', '+ New article')}</button>
      <ul className="lp-admin-list">
        {posts?.map((p) => (
          <li key={p.id}>
            <div><strong>{p.title}</strong><span className="lp-note"> · {p.lang.toUpperCase()} · {p.published ? t('zveřejněno', 'published') : t('koncept', 'draft')} · {fmt(p.created_at)}</span></div>
            <div className="lp-row">
              <button className="lp-link" onClick={() => { setMsg(''); setD({ id: p.id, title: p.title, excerpt: p.excerpt, body: p.body, lang: p.lang, published: p.published }); }}>{t('Upravit', 'Edit')}</button>
              <button className="lp-link danger" onClick={() => del(p)}>{t('Smazat', 'Delete')}</button>
            </div>
          </li>
        ))}
      </ul>
      <AuthorPhotoEditor />
      {!blogDemo && (
        <form onSubmit={newPw} className="lp-form lp-pw">
          <h3>{t('Změnit heslo', 'Change password')}</h3>
          <label>{t('Nové heslo', 'New password')}<input type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></label>
          <button className="lp-btn ghost">{t('Změnit heslo', 'Change password')}</button>
        </form>
      )}
    </section>
  );
}
