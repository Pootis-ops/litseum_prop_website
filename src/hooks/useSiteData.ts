import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ConstitutionArticle,
  NewsPost,
  QuizQuestion,
  SiteLink,
  SiteText,
} from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

export function useSiteData() {
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [news, setNews] = useState<NewsPost[]>([]);
  const [articles, setArticles] = useState<ConstitutionArticle[]>([]);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const loadingRef = useRef(true);

  const load = useCallback(async (showSpinner: boolean) => {
    if (showSpinner) setLoading(true);

    const [t, n, a, q, l] = await Promise.all([
      supabase.from('site_texts').select('key,value'),
      supabase
        .from('news')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false }),
      supabase
        .from('constitution_articles')
        .select('article_number,chapter_title,paragraphs,updated_at')
        .order('article_number', { ascending: true }),
      supabase
        .from('quiz_questions')
        .select('id,section,question,options,correct_index')
        .order('created_at', { ascending: true }),
      supabase.from('links').select('key,url'),
    ]);

    const firstError = t.error ?? n.error ?? a.error ?? q.error ?? l.error;
    if (firstError) {
      setError('Не удалось загрузить содержимое сайта. Обновите страницу.');
      setLoading(false);
      return;
    }

    const textMap: Record<string, string> = {};
    ((t.data as SiteText[]) ?? []).forEach((row) => (textMap[row.key] = row.value));
    setTexts(textMap);

    setNews((n.data as NewsPost[]) ?? []);
    setArticles((a.data as ConstitutionArticle[]) ?? []);
    setQuiz((q.data as QuizQuestion[]) ?? []);

    const linkMap: Record<string, string> = {};
    ((l.data as SiteLink[]) ?? []).forEach((row) => (linkMap[row.key] = row.url));
    setLinks(linkMap);

    setError(null);
    loadingRef.current = false;
    setLoading(false);
  }, []);

  const applyNews = useCallback(
    (payload: { eventType: string; new: unknown; old: unknown }) => {
      setNews((prev) => {
        if (payload.eventType === 'DELETE') {
          const id = (payload.old as { id?: string }).id;
          return id ? prev.filter((p) => p.id !== id) : prev;
        }
        const row = payload.new as NewsPost;
        if (!row?.id) return prev;
        if (payload.eventType === 'INSERT') {
          if (!row.published) return prev;
          return [row, ...prev.filter((p) => p.id !== row.id)];
        }
        if (!row.published) return prev.filter((p) => p.id !== row.id);
        const next = [row, ...prev.filter((p) => p.id !== row.id)];
        next.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
        return next;
      });
    },
    [],
  );

  const applyArticle = useCallback(
    (payload: { eventType: string; new: unknown; old: unknown }) => {
      setArticles((prev) => {
        if (payload.eventType === 'DELETE') {
          const num = (payload.old as { article_number?: number }).article_number;
          return num ? prev.filter((a) => a.article_number !== num) : prev;
        }
        const row = payload.new as ConstitutionArticle;
        if (!row?.article_number) return prev;
        const rest = prev.filter((a) => a.article_number !== row.article_number);
        return [...rest, row].sort((a, b) => a.article_number - b.article_number);
      });
    },
    [],
  );

  const applyQuiz = useCallback(
    (payload: { eventType: string; new: unknown; old: unknown }) => {
      setQuiz((prev) => {
        if (payload.eventType === 'DELETE') {
          const id = (payload.old as { id?: string }).id;
          return id ? prev.filter((q) => q.id !== id) : prev;
        }
        const row = payload.new as QuizQuestion;
        if (!row?.id) return prev;
        const rest = prev.filter((q) => q.id !== row.id);
        return [...rest, row];
      });
    },
    [],
  );

  const applyLink = useCallback(
    (payload: { eventType: string; new: unknown; old: unknown }) => {
      setLinks((prev) => {
        if (payload.eventType === 'DELETE') {
          const key = (payload.old as { key?: string }).key;
          if (!key) return prev;
          const next = { ...prev };
          delete next[key];
          return next;
        }
        const row = payload.new as SiteLink;
        if (!row?.key) return prev;
        return { ...prev, [row.key]: row.url };
      });
    },
    [],
  );

  useEffect(() => {
    load(true);

    const textChannel = supabase
      .channel('site-content-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_texts' },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const oldKey = (payload.old as { key?: string }).key;
            if (oldKey) {
              setTexts((prev) => {
                const next = { ...prev };
                delete next[oldKey];
                return next;
              });
            }
            return;
          }
          const row = payload.new as SiteText;
          if (row?.key) setTexts((prev) => ({ ...prev, [row.key]: row.value }));
        },
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news' }, applyNews)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'constitution_articles' },
        applyArticle,
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'quiz_questions' },
        applyQuiz,
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'links' }, applyLink)
      .subscribe();

    return () => {
      supabase.removeChannel(textChannel);
    };
  }, [load, applyNews, applyArticle, applyQuiz, applyLink]);

  return { texts, news, articles, quiz, links, loading, error, refresh: () => load(false) };
}
