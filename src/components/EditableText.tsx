import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, ClipboardEvent } from 'react';
import { Pencil, Check } from 'lucide-react';
import { useEditable } from '@/hooks/useEditable';

type EditableTextProps = {
  textKey: string;
  value: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'small' | 'b';
  className?: string;
  multiline?: boolean;
};

/**
 * Renders a piece of site text as click-to-edit. Every change is saved
 * straight to the database and appears instantly for all visitors.
 */
export function EditableText({
  textKey,
  value,
  as = 'span',
  className = '',
  multiline = false,
}: EditableTextProps) {
  const { updateText } = useEditable();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement | null>(null);
  const Tag = as;

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing && areaRef.current) {
      areaRef.current.focus();
      areaRef.current.style.height = `${areaRef.current.scrollHeight}px`;
    }
  }, [editing]);

  if (editing) {
    const save = async () => {
      setEditing(false);
      const next = draft.trim();
      if (next === value.trim()) return;
      setSaving(true);
      await updateText(textKey, next);
      setSaving(false);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 1500);
    };

    const finishOnEnter = (e: KeyboardEvent) => {
      if (!multiline && e.key === 'Enter') {
        e.preventDefault();
        save();
      }
      if (e.key === 'Escape') {
        setDraft(value);
        setEditing(false);
      }
    };

    const pastePlain = (e: ClipboardEvent) => {
      e.preventDefault();
      const text = e.clipboardData.getData('text/plain').replace(/\s+/g, ' ');
      setDraft((prev) => prev + text);
    };

    return (
      <textarea
        ref={areaRef}
        className={`${className} editable-active w-full resize-none rounded-lg border-2 border-amber-400/80 bg-white/95 px-2 py-1 outline-none`}
        style={{ fontFamily: 'inherit', fontSize: 'inherit', lineHeight: 'inherit', fontWeight: 'inherit', color: 'inherit' }}
        value={draft}
        rows={multiline ? 4 : 1}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={finishOnEnter}
        onPaste={pastePlain}
      />
    );
  }

  return (
    <Tag
      className={`${className} editable-hover group relative cursor-pointer`}
      onClick={() => setEditing(true)}
      title="Нажмите, чтобы отредактировать"
    >
      {value || <span className="opacity-40">— пусто —</span>}
      <span className="pointer-events-none absolute -right-5 top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-60">
        {saving ? (
          <span className="text-xs">…</span>
        ) : saved ? (
          <Check className="h-3.5 w-3.5 text-emerald-600" />
        ) : (
          <Pencil className="h-3 w-3" />
        )}
      </span>
    </Tag>
  );
}
