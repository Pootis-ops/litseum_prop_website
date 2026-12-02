import { useEffect, useState } from 'react';
import { BookOpen, Save } from 'lucide-react';
import type { ConstitutionArticle } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

/**
 * Admin panel for editing or adding Constitution articles.
 * Pick a number (1-155), the existing text loads, edit and save.
 */
export function ArticleEditor({
  articles,
  onChanged,
}: {
  articles: ConstitutionArticle[];
  onChanged: () => void;
}) {
  const [number, setNumber] = useState<string>('');
  const [chapter, setChapter] = useState('');
  const [paragraphs, setParagraphs] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const n = parseInt(number, 10);
    const existing = articles.find((a) => a.article_number === n);
    if (existing) {
      setChapter(existing.chapter_title);
      setParagraphs(existing.paragraphs);
      setMessage('Статья загружена — можно изменить и сохранить.');
    } else {
      setChapter('');
      setParagraphs('');
      setMessage(n >= 1 && n <= 155 ? 'Новая статья.' : '');
    }
  }, [number, articles]);

  const save = async () => {
    const n = parseInt(number, 10);
    if (!(n >= 1 && n <= 155)) {
      setMessage('Введите номер статьи от 1 до 155.');
      return;
    }
    if (!chapter.trim()) {
      setMessage('Укажите название главы.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('constitution_articles').upsert({
      article_number: n,
      chapter_title: chapter.trim(),
      paragraphs: paragraphs.trim(),
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) {
      setMessage('Не получилось сохранить. Попробуйте ещё раз.');
      return;
    }
    setMessage(`Статья ${n} сохранена.`);
    onChanged();
  };

  const clear = async () => {
    const n = parseInt(number, 10);
    const existing = articles.find((a) => a.article_number === n);
    if (!existing) {
      setMessage('Такой статьи нет.');
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from('constitution_articles')
      .delete()
      .eq('article_number', n);
    setSaving(false);
    if (error) {
      setMessage('Не получилось удалить.');
      return;
    }
    setMessage(`Статья ${n} удалена.`);
    setParagraphs('');
    setChapter('');
    onChanged();
  };

  return (
    <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-5">
      <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
        <BookOpen className="h-4 w-4 text-amber-600" />
        Редактор статей Конституции
      </h3>
      <div className="grid gap-3">
        <input
          type="number"
          min={1}
          max={155}
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="Номер статьи (1–155)"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        <input
          value={chapter}
          onChange={(e) => setChapter(e.target.value)}
          placeholder="Название главы, например: Глава VIII. Социальные права"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        <textarea
          rows={6}
          value={paragraphs}
          onChange={(e) => setParagraphs(e.target.value)}
          placeholder="Текст статьи. Каждый абзац с новой строки."
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Сохранить статью
          </button>
          <button
            onClick={clear}
            disabled={saving}
            className="rounded-xl border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
          >
            Удалить статью
          </button>
          {message && <span className="text-xs text-slate-600">{message}</span>}
        </div>
      </div>
    </div>
  );
}
