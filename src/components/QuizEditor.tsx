import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import type { QuizQuestion } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

type EditorState = {
  id?: string;
  question: string;
  options: string;
  correct_index: number;
};

const empty: EditorState = { question: '', options: '', correct_index: 0 };

/** Admin panel to add, edit and remove quiz questions of one section. */
export function QuizEditor({
  section,
  sectionLabel,
  questions,
  onChanged,
}: {
  section: 'constitution' | 'ogp';
  sectionLabel: string;
  questions: QuizQuestion[];
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState<EditorState>(empty);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const startEdit = (q: QuizQuestion) => {
    setEditing({
      id: q.id,
      question: q.question,
      options: q.options,
      correct_index: q.correct_index,
    });
    setMessage('');
  };

  const save = async () => {
    if (!editing.question.trim()) {
      setMessage('Введите вопрос.');
      return;
    }
    setSaving(true);
    const payload = {
      section,
      question: editing.question.trim(),
      options: editing.options.trim(),
      correct_index: editing.correct_index,
    };
    const { error } = editing.id
      ? await supabase.from('quiz_questions').update(payload).eq('id', editing.id)
      : await supabase.from('quiz_questions').insert(payload);
    setSaving(false);
    if (error) {
      setMessage('Не получилось сохранить.');
      return;
    }
    setMessage('Сохранено.');
    setEditing(empty);
    onChanged();
  };

  const remove = async (id: string) => {
    setSaving(true);
    const { error } = await supabase.from('quiz_questions').delete().eq('id', id);
    setSaving(false);
    setMessage(error ? 'Не получилось удалить.' : 'Вопрос удалён.');
    if (!error) {
      if (editing.id === id) setEditing(empty);
      onChanged();
    }
  };

  return (
    <div className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-5">
      <h3 className="mb-3 text-base font-bold text-slate-900">
        Редактор тестов — {sectionLabel}
      </h3>

      <div className="mb-4 grid gap-2">
        {questions.map((q) => (
          <div
            key={q.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5"
          >
            <span className="text-sm text-slate-800">{q.question}</span>
            <span className="flex gap-2">
              <button
                onClick={() => startEdit(q)}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
              >
                Изменить
              </button>
              <button
                onClick={() => remove(q.id)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" />
                Удалить
              </button>
            </span>
          </div>
        ))}
        {questions.length === 0 && (
          <p className="text-sm text-slate-500">Пока нет вопросов.</p>
        )}
      </div>

      <div className="grid gap-3 rounded-xl border border-dashed border-amber-400 bg-white/70 p-4">
        <input
          value={editing.question}
          onChange={(e) => setEditing({ ...editing, question: e.target.value })}
          placeholder="Текст вопроса"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        <textarea
          rows={3}
          value={editing.options}
          onChange={(e) => setEditing({ ...editing, options: e.target.value })}
          placeholder="Варианты ответа — каждый с новой строки"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-amber-500"
        />
        <label className="text-xs font-medium text-slate-600">
          Номер правильного ответа (считая с 1):
          <input
            type="number"
            min={1}
            max={6}
            value={editing.correct_index + 1}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              setEditing({ ...editing, correct_index: (v >= 1 ? v : 1) - 1 });
            }}
            className="ml-2 w-16 rounded-lg border border-slate-300 px-2 py-1 text-sm outline-none focus:border-amber-500"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={save}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
          >
            {editing.id ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editing.id ? 'Сохранить изменения' : 'Добавить вопрос'}
          </button>
          {editing.id && (
            <button
              onClick={() => setEditing(empty)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Отменить
            </button>
          )}
          {message && <span className="text-xs text-slate-600">{message}</span>}
        </div>
      </div>
    </div>
  );
}
