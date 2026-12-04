// Přistávací stránka hushki.cz/o-aplikaci: úvod, problémy, jak to funguje, Premium, O nás, blog, patička.
// Podstránky přes # (blog, článek, správa blogu, zásady), texty česky i anglicky přes t().
import { useEffect, useState } from 'react';
import { setLang, t, useLang } from '../lib/i18n';
import { PRICE_MONTH, PRICE_YEAR } from '../lib/premium';
import { COPYRIGHT_YEAR, INFO_EMAIL, OPERATOR, SUPPORT_EMAIL, operatorAddress, privacySections, privacyUpdated } from '../data/privacy';
import { BlogAdmin, BlogList, BlogPost, BlogTeaser } from './Blog';

const APP = '/';
const IMG = '/o-aplikaci/img/';
/** Odkazy na sítě: doplnit, až budou profily. */
const SOCIAL: [string, string][] = [['Instagram', '#'], ['Facebook', '#'], ['TikTok', '#']];

const useHash = () => {
  const [h, setH] = useState(() => location.hash.slice(1));
  useEffect(() => {
    const on = () => setH(location.hash.slice(1));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return decodeURIComponent(h);
};

export function Landing() {
  const lang = useLang();
  const hash = useHash();
  const page = hash.split('/')[0];
  useEffect(() => { document.title = t('Hushki – Něco jen pro vás dva', 'Hushki – Something just for the two of you'); }, [lang]);
  useEffect(() => {
    if (['blog', 'admin', 'soukromi'].includes(page)) scrollTo(0, 0);
    else if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
  }, [hash, page]);

  let body;
  if (page === 'blog' && hash.includes('/')) body = <BlogPost slug={hash.slice(5)} />;
  else if (page === 'blog') body = <BlogList />;
  else if (page === 'admin') body = <BlogAdmin />;
  else if (page === 'soukromi') body = <Privacy />;
  else body = <Home />;

  return (
    <div className="lp">
      <header className="lp-top">
        <a href="#" className="lp-logo" aria-label="Hushki"><img src="/hushki-wordmark.png" alt="Hushki" /></a>
        <nav className="lp-nav">
          <a href="#jak">{t('Jak to funguje', 'How it works')}</a>
          <a href="#premium">Premium</a>
          <a href="#o-nas">{t('O nás', 'About')}</a>
          <a href="#blog">Blog</a>
        </nav>
        <div className="lp-lang" role="radiogroup" aria-label="Jazyk / Language">
          {(['cs', 'en'] as const).map((l) => (
            <button key={l} role="radio" aria-checked={lang === l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
          ))}
        </div>
      </header>
      <main>{body}</main>
      <Footer />
    </div>
  );
}

const Cta = ({ small }: { small?: boolean }) => (
  <a className={`lp-btn primary${small ? ' small' : ''}`} href={APP}>{t('Vyzkoušet Hushki', 'Try Hushki')}</a>
);

const Phone = ({ src, alt }: { src: string; alt: string }) => (
  <div className="lp-phone"><img src={IMG + src} alt={alt} loading="lazy" width={390} height={844} /></div>
);

function Home() {
  return (
    <>
      <section className="lp-hero">
        <div className="lp-hero-text">
          <h1>{t('Něco jen', 'Something just')} <em>{t('pro vás dva', 'for the two of you')}</em></h1>
          <p className="lp-lead">{t(
            'Soukromé vzkazy pro páry. Pošlete přání zamčené heslem, samolepku místo SMS a vše, co nepatří mezi nákupy a práci.',
            'Private messages for couples. Send a wish locked with a password, a sticker instead of a text, and everything that doesn’t belong between groceries and work.')}</p>
          <div className="lp-cta-row">
            <Cta />
            <a className="lp-btn ghost" href="#jak">{t('Jak to funguje', 'How it works')}</a>
          </div>
          <p className="lp-note">{t('Zdarma, bez App Store. Stačí otevřít v telefonu a přidat na plochu.', 'Free, no App Store. Just open it on your phone and add it to your home screen.')}</p>
        </div>
        <Phone src="samolepky.webp" alt={t('Chat Hushki se samolepkami', 'Hushki chat with stickers')} />
      </section>

      <section className="lp-sec" id="problemy">
        <h2>{t('Tři věci, které Hushki řeší', 'Three things Hushki solves')}</h2>
        <div className="lp-cards">
          <article className="lp-card">
            <span className="lp-num">1</span>
            <h3>{t('Přání z ložnice nemá kudy poslat', 'A bedroom wish has nowhere to go')}</h3>
            <p>{t('Když má člověk přání, které by chtěl v ložnici zkusit, většinou ho nepošle. Nemá bezpečnou aplikaci, přes kterou by to šlo.',
              'When you have a wish you’d like to try in the bedroom, you usually don’t send it. There is no safe app to send it through.')}</p>
            <p className="lp-answer">{t('Hushki je soukromá místnost jen pro vás dva. Vzkazy se šifrují přímo v telefonu.', 'Hushki is a private room just for the two of you. Messages are encrypted right on your phone.')}</p>
          </article>
          <article className="lp-card">
            <span className="lp-num">2</span>
            <h3>{t('Strach, že se mi vysměje', 'Afraid of being laughed at')}</h3>
            <p>{t('Tajné přání, u kterého si člověk není jistý, většinou nikdy neřekne.',
              'A secret wish you’re not sure about usually never gets said.')}</p>
            <p className="lp-answer">{t('Hushki má dva profily, pro muže a pro ženu, s připravenými přáními a fantaziemi. Stačí vybrat, upravit podle sebe a poslat.',
              'Hushki has two profiles, for him and for her, with ready-made wishes and fantasies. Just pick one, make it your own and send it.')}</p>
          </article>
          <article className="lp-card">
            <span className="lp-num">3</span>
            <h3>{t('Zpráva, která vyskočí na poradě', 'A message that pops up in a meeting')}</h3>
            <p>{t('Napsat druhý den „včera večer se mi to líbilo“? Nikdo nechce, aby mu tohle vyskočilo uprostřed porady.',
              'Texting “I liked last night” the next day? Nobody wants that popping up in the middle of a meeting.')}</p>
            <p className="lp-answer">{t('V Hushki pošlete samolepku. Partnerovi přijde jen diskrétní upozornění.', 'In Hushki you send a sticker. Your partner only gets a discreet notification.')}</p>
            <div className="lp-stickers">
              <img src={IMG + 'o31.webp'} alt="Yesterday I liked it" loading="lazy" />
              <img src={IMG + 'o32.webp'} alt="Last night was amazing" loading="lazy" />
            </div>
          </article>
        </div>
      </section>

      <section className="lp-sec" id="jak">
        <h2>{t('Jak to funguje', 'How it works')}</h2>
        <div className="lp-steps">
          <div className="lp-step">
            <Phone src="mistnost.webp" alt={t('Pozvánka do místnosti', 'Room invitation')} />
            <h3>{t('1. Tajná místnost', '1. A secret room')}</h3>
            <p>{t('Založte místnost a pošlete partnerovi pozvánku. Kód místnosti je zároveň klíč k vašim vzkazům, nikdo jiný je nepřečte, ani my.',
              'Create a room and send your partner an invite. The room code is also the key to your messages. Nobody else can read them, not even us.')}</p>
          </div>
          <div className="lp-step">
            <Phone src="prani-zamek.webp" alt={t('Přání zamčené heslem', 'A wish locked with a password')} />
            <h3>{t('2. Přání se zámkem', '2. A wish under lock')}</h3>
            <p>{t('Vyberte přání z Legendy a zamkněte ho 4místným heslem. Partner uvidí jen začátek. Když si o heslo řekne, víte, že má zájem.',
              'Pick a wish from the Legend and lock it with a 4-digit password. Your partner sees only the beginning. When they ask for the password, you know they’re interested.')}</p>
          </div>
          <div className="lp-step">
            <Phone src="samolepky.webp" alt={t('Samolepky', 'Stickers')} />
            <h3>{t('3. Samolepky místo SMS', '3. Stickers instead of texts')}</h3>
            <p>{t('Píšete si samolepkami: ocenění, domluva, dárky i pikantní čísla. Zprávy samy zmizí 48 hodin po té poslední.',
              'You talk in stickers: compliments, plans, gifts and spicy numbers. Messages disappear 48 hours after the last one.')}</p>
          </div>
        </div>
        <div className="lp-center"><Cta /></div>
      </section>

      <section className="lp-sec" id="premium">
        <h2>{t('Zdarma a Premium', 'Free and Premium')}</h2>
        <div className="lp-plans">
          <div className="lp-plan">
            <h3>{t('Zdarma', 'Free')}</h3>
            <p className="lp-price">0 Kč</p>
            <ul>
              <li>{t('Soukromá místnost pro vás dva', 'A private room for the two of you')}</li>
              <li>{t('Samolepky ve všech záložkách', 'Stickers in every tab')}</li>
              <li>{t('Pikantní čísla 1–20 a kostka', 'Spicy numbers 1–20 and the dice')}</li>
              <li>{t('Úprava 2 vlastních přání', 'Edit 2 of your own wishes')}</li>
              <li>{t('Šifrování a zámek PINem', 'Encryption and PIN lock')}</li>
            </ul>
          </div>
          <div className="lp-plan pro">
            <h3>Premium</h3>
            <p className="lp-price">{PRICE_MONTH} <small>{t('měsíčně', 'a month')}</small></p>
            <p className="lp-price-alt">{t(`nebo ${PRICE_YEAR} ročně (ušetříte 38 %)`, `or ${PRICE_YEAR} a year (save 38%)`)}</p>
            <ul>
              <li>{t('Prémiové samolepky v každé záložce', 'Premium stickers in every tab')}</li>
              <li>{t('Pikantní čísla 21–35, kostka se všemi čísly', 'Spicy numbers 21–35, dice with all numbers')}</li>
              <li>{t('Úprava libovolného počtu přání', 'Edit as many wishes as you like')}</li>
              <li>{t('Jedno předplatné platí pro vás oba', 'One subscription covers you both')}</li>
              <li>{t('Nové samolepky průběžně přibývají', 'New stickers added regularly')}</li>
            </ul>
          </div>
        </div>
        <p className="lp-note lp-center">{t('Platba kartou přes Stripe, předplatné jde kdykoli zrušit.', 'Card payment via Stripe, cancel anytime.')}</p>
      </section>

      <section className="lp-sec" id="o-nas">
        <h2>{t('O nás', 'About us')}</h2>
        <div className="lp-about">
          {/* TODO: Petrova fotka → public/o-aplikaci/img/petr.webp */}
          <div className="lp-photo" aria-label={t('Místo pro fotku', 'Photo placeholder')}>{t('Fotka autora', 'Author photo')}</div>
          <div className="lp-story">
            <p>{t('S manželkou si píšeme hlavně přes iMessage, občas přes WhatsApp. Jako u většiny párů se tam mísí všechno, co zrovna řešíme v běžném dni. Když jsem jí chtěl napsat něco osobnějšího a pikantnějšího, nechtěl jsem, aby to zapadlo mezi všední zprávy. A ještě méně jsem chtěl, aby taková zpráva dorazila v nevhodnou chvíli.',
              'My wife and I text mostly over iMessage, sometimes WhatsApp. Like most couples, everything we deal with day to day ends up there. When I wanted to write her something more personal and a little spicy, I didn’t want it to get lost among everyday messages. And even less did I want it to arrive at the wrong moment.')}</p>
            <p>{t('Napadlo mě vytvořit aplikaci určenou právě jen pro tohle. Klidné a soukromé místo, kde si dva lidé mohou sdělovat svá přání. Přání se v ní dá poslat zamčené heslem: odešlu ho bez obav, a když si o heslo partnerka řekne, vím, že ji zajímá.',
              'So I decided to create an app made just for this. A calm, private place where two people can share their wishes. A wish can be sent locked with a password: I send it without worry, and when my wife asks for the password, I know she’s interested.')}</p>
            <p>{t('Z této myšlenky vzniklo Hushki. Aplikace, která pomáhá párům mluvit o tom, o čem se jinak mluví těžko.',
              'That idea became Hushki. An app that helps couples talk about the things that are otherwise hard to say.')}</p>
            <p className="lp-sign">Petr Baťa, {t('autor Hushki', 'creator of Hushki')}</p>
          </div>
        </div>
        {/* TODO: recenze, až budou */}
        <div className="lp-reviews">
          <h3>{t('Co říkají páry', 'What couples say')}</h3>
          <p className="lp-note">{t('Brzy tu budou první recenze.', 'First reviews coming soon.')}</p>
        </div>
      </section>

      <section className="lp-sec" id="blog-home">
        <h2>Blog</h2>
        <BlogTeaser />
      </section>

      <section className="lp-final">
        <h2>{t('Zkuste to dnes večer', 'Try it tonight')}</h2>
        <Cta />
      </section>
    </>
  );
}

function Privacy() {
  return (
    <section className="lp-sec lp-doc">
      <h1>{t('Zásady ochrany osobních údajů', 'Privacy policy')}</h1>
      <p className="lp-note">{t('Aktualizováno', 'Updated')} {privacyUpdated()}</p>
      {privacySections().map((s) => (
        <div key={s.title}><h3>{s.title}</h3>{s.body.map((b, i) => <p key={i}>{b}</p>)}</div>
      ))}
    </section>
  );
}

function Footer() {
  return (
    <footer className="lp-foot">
      <div className="lp-foot-cols">
        <div>
          <img src="/hushki-wordmark.png" alt="Hushki" className="lp-foot-logo" />
          <p>{OPERATOR.name} · IČO {OPERATOR.id}<br />{operatorAddress()}</p>
        </div>
        <div>
          <h4>{t('Kontakt', 'Contact')}</h4>
          <p><a href={`mailto:${INFO_EMAIL}`}>{INFO_EMAIL}</a><br /><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></p>
        </div>
        <div>
          <h4>{t('Sítě', 'Social')}</h4>
          <p>{SOCIAL.map(([n, h]) => <a key={n} href={h} className="lp-social">{n}</a>)}</p>
        </div>
        <div>
          <h4>Hushki</h4>
          <p><a href={APP}>{t('Otevřít aplikaci', 'Open the app')}</a><br /><a href="#soukromi">{t('Ochrana soukromí', 'Privacy')}</a><br /><a href="#blog">Blog</a></p>
        </div>
      </div>
      <p className="lp-copy">© {COPYRIGHT_YEAR} Hushki</p>
    </footer>
  );
}
