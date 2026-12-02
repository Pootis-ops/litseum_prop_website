import { useState } from 'react';
import { Check, ExternalLink, Pencil, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEditable } from '@/hooks/useEditable';

type EditableLinkProps = {
  linkKey: string;
  url: string;
  children: ReactNode;
  className?: string;
};

/** Renders a link; clicking the pencil opens an inline address editor. */
export function EditableLink({ linkKey, url, children, className = '' }: EditableLinkProps) {
  const { updateLink } = useEditable();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(url);
  const [error, setError] = useState('');

  if (editing) {
    const save = async () => {
      const next = draft.trim();
      if (!/^https?:\/\//.test(next)) {
        setError('Ссылка должна начинаться с https://');
        return;
      }
      await updateLink(linkKey, next);
      setEditing(false);
      setError('');
    };

    return (
      <span className="inline-flex flex-wrap items-center gap-2">
        <input
          className="rounded-lg border-2 border-amber-400/80 px-3 py-2 text-sm text-slate-900 outline-none"
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') setEditing(false);
          }}
          placeholder="https://..."
        />
        <button
          onClick={save}
          className="rounded-full bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
          title="Сохранить"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          onClick={() => setEditing(false)}
          className="rounded-full bg-slate-400 p-1.5 text-white hover:bg-slate-500"
          title="Отмена"
        >
          <X className="h-4 w-4" />
        </button>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </span>
    );
  }

  return (
    <span className="group/link inline-flex items-center gap-1">
      <a href={url} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
      <button
        onClick={(e) => {
          e.preventDefault();
          setDraft(url);
          setEditing(true);
        }}
        className="rounded-full bg-amber-400 p-1 text-slate-900 shadow opacity-60 transition hover:opacity-100"
        title="Изменить ссылку"
      >
        <Pencil className="h-3 w-3" />
      </button>
      <ExternalLink className="h-3 w-3 text-slate-400" />
    </span>
  );
}
