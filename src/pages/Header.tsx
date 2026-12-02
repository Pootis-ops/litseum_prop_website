import { EditableText } from '@/components/EditableText';
import { usePage } from '@/hooks/usePage';
import { NAV } from '@/components/nav';
import { GraduationCap, Pencil } from 'lucide-react';
import type { Texts } from '@/pages/sections';

export function Header({ texts }: { texts: Texts }) {
  const { page, setPage } = usePage();

  return (
    <header className="bg-gradient-to-r from-sky-950 via-sky-900 to-sky-800 text-white">
      <div className="mx-auto w-full max-w-5xl px-4 pb-5 pt-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 border-amber-400 bg-sky-900">
              <GraduationCap className="h-7 w-7 text-amber-400" />
            </div>
            <div>
              <EditableText
                textKey="header.title"
                value={texts['header.title'] ?? ''}
                as="h1"
                className="text-lg font-extrabold tracking-wide sm:text-xl"
              />
              <EditableText
                textKey="header.subtitle"
                value={texts['header.subtitle'] ?? ''}
                as="p"
                className="max-w-md text-xs text-sky-200 sm:text-sm"
              />
            </div>
          </div>
          <span className="hidden items-center gap-1.5 rounded-xl border border-amber-300/60 px-3 py-2 text-xs font-semibold text-amber-200 sm:inline-flex">
            <Pencil className="h-3.5 w-3.5" />
            Нажмите на любой текст, чтобы изменить его
          </span>
        </div>
        <nav className="mt-5 flex flex-wrap gap-2">
          {NAV.map((n) => (
            <button
              key={n.id}
              onClick={() => setPage(n.id)}
              className={`rounded-xl border px-3.5 py-2 text-sm transition ${
                page === n.id
                  ? 'border-amber-400 bg-amber-400 font-bold text-sky-950'
                  : 'border-white/25 font-medium text-white hover:bg-amber-400/90 hover:text-sky-950'
              }`}
            >
              {n.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer({ texts }: { texts: Texts }) {
  return (
    <footer className="mt-auto bg-sky-950 py-6 text-center text-xs text-sky-300 sm:text-sm">
      <EditableText
        textKey="footer.text"
        value={texts['footer.text'] ?? ''}
        as="span"
      />
    </footer>
  );
}
