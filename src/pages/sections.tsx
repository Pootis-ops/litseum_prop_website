import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { MapPin, Phone, Mail, Search } from 'lucide-react';
import { EditableText } from '@/components/EditableText';
import { EditableLink } from '@/components/EditableLink';
import { QuizBox } from '@/components/QuizBox';
import { QuizEditor } from '@/components/QuizEditor';
import { ArticleEditor } from '@/components/ArticleEditor';
import { NewsAdmin, NewsDeleteButton } from '@/components/NewsAdmin';
import { usePage } from '@/hooks/usePage';
import type { PageId } from '@/hooks/usePage';

export type Texts = Record<string, string>;

export type SectionProps = {
  texts: Texts;
  links: Record<string, string>;
  news: NewsPostRow[];
  articles: ArticleRow[];
  quiz: QuizRow[];
  refresh: () => void;
};

type NewsPostRow = {
  id: string;
  title: string;
  body: string;
  image_url: string | null;
  created_at: string;
};
type ArticleRow = {
  article_number: number;
  chapter_title: string;
  paragraphs: string;
  updated_at: string;
};
type QuizRow = {
  id: string;
  section: 'constitution' | 'ogp';
  question: string;
  options: string;
  correct_index: number;
};

function T({
  texts,
  k,
  as = 'span',
  className = '',
  multiline = false,
}: {
  texts: Texts;
  k: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'small' | 'b';
  className?: string;
  multiline?: boolean;
}) {
  return (
    <EditableText
      textKey={k}
      value={texts[k] ?? ''}
      as={as}
      className={className}
      multiline={multiline}
    />
  );
}

function SectionTitle({ texts, k }: { texts: Texts; k: string }) {
  return (
    <T
      texts={texts}
      k={k}
      as="h2"
      className="mb-5 text-2xl font-bold text-slate-900 sm:text-3xl"
    />
  );
}

function Callout({ texts, k }: { texts: Texts; k: string }) {
  return (
    <div className="rounded-2xl border-l-4 border-amber-400 bg-slate-100 p-5">
      <T
        texts={texts}
        k={k}
        as="p"
        className="text-sm leading-relaxed text-slate-700"
        multiline
      />
    </div>
  );
}

/* ---------------------------------- HOME ---------------------------------- */

function Home({ texts }: SectionProps) {
  const { setPage } = usePage();
  const cards: { icon: string; target: PageId; key: string }[] = [
    { icon: '📰', target: 'news', key: 'card1' },
    { icon: '🏛️', target: 'leadership', key: 'card2' },
    { icon: '📘', target: 'constitution', key: 'card3' },
    { icon: '⚖️', target: 'ogp', key: 'card4' },
    { icon: '☎️', target: 'contacts', key: 'card5' },
  ];

  return (
    <div>
      <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-sky-900 via-sky-800 to-sky-600 p-8 text-white sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/25 shadow-[0_0_0_40px_rgba(255,255,255,0.04),0_0_0_80px_rgba(255,255,255,0.04)]" />
        <EditableText
          textKey="hero.title"
          value={texts['hero.title'] ?? ''}
          as="h2"
          className="mb-3 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl"
        />
        <EditableText
          textKey="hero.text"
          value={texts['hero.text'] ?? ''}
          as="p"
          multiline
          className="mb-5 max-w-xl text-sm leading-relaxed text-sky-100 sm:text-base"
        />
        <button
          onClick={() => setPage('constitution')}
          className="rounded-full bg-amber-400 px-5 py-2.5 text-sm font-bold text-sky-950 shadow transition hover:bg-amber-300"
        >
          {texts['hero.button'] || 'Изучать Конституцию'} →
        </button>
      </div>

      <SectionTitle texts={texts} k="home.sectionTitle" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <button
            key={c.key}
            onClick={() => setPage(c.target)}
            className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-2 text-3xl">{c.icon}</div>
            <T
              texts={texts}
              k={`home.${c.key}.title`}
              as="h3"
              className="mb-1 font-bold text-slate-900"
            />
            <T texts={texts} k={`home.${c.key}.text`} as="p" className="text-sm text-slate-500" />
          </button>
        ))}
      </div>
      <div className="mt-6">
        <Callout texts={texts} k="home.callout" />
      </div>
    </div>
  );
}

/* ---------------------------------- NEWS ---------------------------------- */

function News({ texts, news, refresh }: SectionProps) {
  return (
    <div>
      <SectionTitle texts={texts} k="news.title" />
      <NewsAdmin posts={news} onChanged={refresh} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {news.map((post) => (
          <article
            key={post.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            {post.image_url ? (
              <img
                src={post.image_url}
                alt=""
                className="h-40 w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
            ) : (
              <div className="grid h-40 w-full place-items-center bg-gradient-to-br from-sky-100 to-slate-100 text-4xl">
                📢
              </div>
            )}
            <div className="p-5">
              <div className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                {new Date(post.created_at).toLocaleDateString('ru-RU')}
              </div>
              <h3 className="mb-1 font-bold text-slate-900">{post.title}</h3>
              <p className="text-sm leading-relaxed text-slate-500">{post.body}</p>
              <NewsDeleteButton post={post} onDeleted={refresh} />
            </div>
          </article>
        ))}
        {news.length === 0 && <p className="text-sm text-slate-500">Новостей пока нет.</p>}
      </div>
    </div>
  );
}

/* ------------------------------- LEADERSHIP ------------------------------- */

function Leadership({ texts }: SectionProps) {
  return (
    <div>
      <SectionTitle texts={texts} k="leadership.title" />
      <div className="mb-6">
        <Callout texts={texts} k="leadership.callout" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <T
              texts={texts}
              k={`leadership.c${i}.title`}
              as="h3"
              className="mb-1 font-bold text-slate-900"
            />
            <T
              texts={texts}
              k={`leadership.c${i}.text`}
              as="p"
              className="text-sm text-slate-500"
              multiline
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------ CONSTITUTION ------------------------------ */

function Constitution({ texts, links, articles, quiz, refresh }: SectionProps) {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((a) =>
      `статья ${a.article_number} ${a.chapter_title} ${a.paragraphs}`
        .toLowerCase()
        .includes(q),
    );
  }, [articles, query]);

  const constitutionQuiz = quiz.filter((q) => q.section === 'constitution');

  return (
    <div>
      <SectionTitle texts={texts} k="constitution.title" />
      <p className="mb-4 text-sm leading-relaxed text-slate-500">
        <T texts={texts} k="constitution.note" as="span" />{' '}
        <EditableLink
          linkKey="lex"
          url={links['lex'] ?? ''}
          className="font-medium text-sky-700 hover:underline"
        >
          Lex.uz
        </EditableLink>
      </p>

      <ArticleEditor articles={articles} onChanged={refresh} />

      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по номеру статьи или ключевому слову"
          className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-sky-500"
        />
      </div>

      <div className="mb-8 grid gap-3">
        {results.map((a) => (
          <div
            key={a.article_number}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <small className="text-xs font-semibold uppercase tracking-wide text-amber-600">
              {a.chapter_title}
            </small>
            <h4 className="mt-0.5 font-bold text-slate-900">Статья {a.article_number}</h4>
            {a.paragraphs
              .split('\n')
              .filter(Boolean)
              .map((p, i) => (
                <p key={i} className="mt-2 text-sm leading-relaxed text-slate-600">
                  {p}
                </p>
              ))}
          </div>
        ))}
        {results.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
            Ничего не найдено среди загруженных статей.
          </div>
        )}
      </div>

      <T
        texts={texts}
        k="constitution.quizTitle"
        as="h3"
        className="mb-3 text-xl font-bold text-slate-900"
      />
      <QuizEditor
        sectionLabel="Конституция"
        section="constitution"
        questions={constitutionQuiz}
        onChanged={refresh}
      />
      <div className="grid gap-3">
        {constitutionQuiz.map((q) => (
          <QuizBox key={q.id} question={q} />
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------- OGP ---------------------------------- */

function Ogp({ texts, quiz, refresh }: SectionProps) {
  const ogpQuiz = quiz.filter((q) => q.section === 'ogp');

  return (
    <div>
      <SectionTitle texts={texts} k="ogp.title" />
      <T
        texts={texts}
        k="ogp.note"
        as="p"
        className="mb-6 text-sm text-slate-500"
        multiline
      />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <T
              texts={texts}
              k={`ogp.c${i}.title`}
              as="h3"
              className="mb-1 font-bold text-slate-900"
            />
            <T
              texts={texts}
              k={`ogp.c${i}.text`}
              as="p"
              className="text-sm text-slate-500"
              multiline
            />
          </div>
        ))}
      </div>
      <T
        texts={texts}
        k="ogp.quizTitle"
        as="h3"
        className="mb-3 text-xl font-bold text-slate-900"
      />
      <QuizEditor sectionLabel="ОГП" section="ogp" questions={ogpQuiz} onChanged={refresh} />
      <div className="grid gap-3">
        {ogpQuiz.map((q) => (
          <QuizBox key={q.id} question={q} />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------- CONTACTS -------------------------------- */

function Contacts({ texts, links }: SectionProps) {
  return (
    <div>
      <SectionTitle texts={texts} k="contacts.title" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl border border-amber-400 bg-gradient-to-br from-sky-900 to-sky-700 p-6 text-white shadow-lg sm:col-span-2">
          <div className="pointer-events-none absolute -bottom-16 -right-8 h-48 w-48 rounded-full border border-white/25 shadow-[0_0_0_24px_rgba(255,255,255,0.05),0_0_0_48px_rgba(255,255,255,0.05)]" />
          <div className="relative flex items-start gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-amber-400">
              <MapPin className="h-6 w-6 text-sky-950" />
            </div>
            <div className="grid gap-2">
              <small className="text-[11px] font-bold tracking-[0.2em] text-amber-300">
                <T texts={texts} k="contacts.addressLabel" as="span" />
              </small>
              <b className="text-base leading-snug sm:text-lg">
                <T texts={texts} k="contacts.addressName" as="span" />
              </b>
              <span>
                <EditableLink
                  linkKey="map"
                  url={links['map'] ?? ''}
                  className="inline-block rounded-full bg-amber-400 px-4 py-1.5 text-sm font-bold text-sky-950 transition hover:bg-amber-300"
                >
                  {texts['contacts.addressButton'] || 'Открыть на карте'} →
                </EditableLink>
              </span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-1 flex items-center gap-2 font-bold text-slate-900">
            <Phone className="h-4 w-4 text-sky-700" />
            <T texts={texts} k="contacts.phone.title" as="span" />
          </h3>
          <T
            texts={texts}
            k="contacts.phone.text"
            as="p"
            className="text-sm text-slate-500"
            multiline
          />
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-1 flex items-center gap-2 font-bold text-slate-900">
            <Mail className="h-4 w-4 text-sky-700" />
            <T texts={texts} k="contacts.email.title" as="span" />
          </h3>
          <T
            texts={texts}
            k="contacts.email.text"
            as="p"
            className="text-sm text-slate-500"
            multiline
          />
        </div>
      </div>
      <div className="mt-6">
        <Callout texts={texts} k="contacts.callout" />
      </div>
    </div>
  );
}

/* --------------------------------- EXPORT --------------------------------- */

export function SectionBody({
  page,
  ...props
}: SectionProps & { page: PageId }) {
  const map: Record<PageId, (p: SectionProps) => ReactNode> = {
    home: Home,
    news: News,
    leadership: Leadership,
    constitution: Constitution,
    ogp: Ogp,
    contacts: Contacts,
  };
  const Renderer = map[page];
  return <Renderer {...props} />;
}
