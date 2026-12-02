import { useState } from 'react';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
import type { NewsPost } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

/**
 * Panel above the news feed: publish a new post (with optional photo) and
 * remove existing ones. Changes are stored in the database and appear
 * instantly for every visitor via realtime updates.
 */
export function NewsAdmin({
  posts,
  onChanged,
}: {
  posts: NewsPost[];
  onChanged: () => void;
}) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const publish = async () => {
    if (!title.trim()) {
      setMessage('Введите заголовок.');
      return;
    }
    setSaving(true);
    let finalUrl = imageUrl.trim() || null;

    if (file) {
      const safeName = `news/${Date.now()}-${file.name.replace(/[^\w.\-]/g, '_')}`;
      const { error: uploadError } = await supabase.storage
        .from('news-photos')
        .upload(safeName, file, { upsert: true });
      if (uploadError) {
        setSaving(false);
        setMessage('Не получилось загрузить фото. Попробуйте ещё раз.');
        return;
      }
      const { data } = supabase.storage.from('news-photos').getPublicUrl(safeName);
      finalUrl = data.publicUrl;
    }

    const { error } = await supabase.from('news').insert({
      title: title.trim(),
      body: body.trim(),
      image_url: finalUrl,
    });
    setSaving(false);
    if (error) {
      setMessage('Не получилось опубликовать.');
      return;
    }
    setTitle('');
    setBody('');
    setImageUrl('');
    setFile(null);
    setMessage('Опубликовано.');
    onChanged();
  };

  const remove = async (post: NewsPost) => {
    const { error } = await supabase.from('news').delete().eq('id', post.id);
    setMessage(error ? 'Не получилось удалить.' : 'Новость удалена.');
    if (!error) onChanged();
  };

  return (
    <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5">
      <h3 className="mb-3 text-base font-bold text-slate-900">Добавить новость</h3>
      <div className="grid gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Заголовок"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        <textarea
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Текст новости"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Ссылка на фото (необязательно), например https://..."
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        <label className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
          <ImagePlus className="h-4 w-4 text-amber-600" />
          или выберите файл с компьютера:
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="text-xs"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={publish}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Опубликовать
          </button>
          {message && <span className="text-xs text-slate-600">{message}</span>}
        </div>
      </div>
    </div>
  );
}

/** Delete button shown on every news card in the feed. */
export function NewsDeleteButton({ post, onDeleted }: { post: NewsPost; onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="mt-3 inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
      >
        <Trash2 className="h-3 w-3" />
        Удалить
      </button>
    );
  }

  return (
    <span className="mt-3 inline-flex items-center gap-2 text-xs">
      <button
        onClick={async () => {
          const { error } = await supabase.from('news').delete().eq('id', post.id);
          if (error) setConfirming(false);
          else onDeleted();
        }}
        className="rounded-lg bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700"
      >
        Точно удалить
      </button>
      <button
        onClick={() => setConfirming(false)}
        className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-slate-600 hover:bg-slate-50"
      >
        Отмена
      </button>
    </span>
  );
}
