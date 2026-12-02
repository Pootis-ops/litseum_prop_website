import { useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { QuizQuestion } from '@/lib/supabase';

export function QuizBox({ question }: { question: QuizQuestion }) {
  const options = question.options.split('\n').map((o) => o.trim()).filter(Boolean);
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="mb-3 font-semibold text-slate-900">{question.question}</p>
      <div className="grid gap-2">
        {options.map((option, i) => {
          const isCorrect = i === question.correct_index;
          const isPicked = picked === i;
          let optionClass =
            'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100';
          if (picked !== null) {
            if (isCorrect) optionClass = 'border-emerald-500 bg-emerald-50 text-emerald-900';
            else if (isPicked) optionClass = 'border-red-400 bg-red-50 text-red-900';
            else optionClass = 'border-slate-200 bg-slate-50 text-slate-500';
          }
          return (
            <button
              key={i}
              disabled={picked !== null}
              onClick={() => setPicked(i)}
              className={`rounded-xl border px-4 py-2.5 text-left text-sm transition ${optionClass}`}
            >
              {option}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p className="mt-3 flex items-center gap-2 text-sm font-medium">
          {picked === question.correct_index ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span className="text-emerald-700">Верно!</span>
            </>
          ) : (
            <>
              <XCircle className="h-4 w-4 text-red-500" />
              <span className="text-red-700">
                Неверно. Изучите материал и попробуйте ещё раз.
              </span>
            </>
          )}
        </p>
      )}
      {picked !== null && (
        <button
          onClick={() => setPicked(null)}
          className="mt-3 text-xs font-medium text-sky-700 hover:underline"
        >
          Пройти ещё раз
        </button>
      )}
    </div>
  );
}
