import { useEffect, useState } from 'react';
import { EditableProvider } from '@/hooks/useEditable';
import { PageContext } from '@/hooks/usePage';
import { useSiteData } from '@/hooks/useSiteData';
import { supabase } from '@/lib/supabase';
import type { PageId } from '@/hooks/usePage';
import { NAV } from '@/components/nav';
import { Header, Footer } from '@/pages/Header';
import { SectionBody } from '@/pages/sections';

function Shell() {
  const { texts, news, articles, quiz, links, loading, error, refresh } = useSiteData();
  const [page, setPage] = useState<PageId>(() => {
    const hash = window.location.hash.slice(1) as PageId;
    return NAV.some((n) => n.id === hash) ? hash : 'home';
  });

  useEffect(() => {
    const onHash = () => {
      const hash = window.location.hash.slice(1) as PageId;
      if (NAV.some((n) => n.id === hash)) setPage(hash);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = (p: PageId) => {
    setPage(p);
    if (window.location.hash.slice(1) !== p) window.location.hash = p;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const updateText = async (key: string, value: string) => {
    const { error: err } = await supabase
      .from('site_texts')
      .upsert({ key, value, updated_at: new Date().toISOString() });
    if (err) refresh();
  };

  const updateLink = async (key: string, url: string) => {
    const { error: err } = await supabase
      .from('links')
      .upsert({ key, url, updated_at: new Date().toISOString() });
    if (!err) refresh();
  };

  return (
    <EditableProvider updateText={updateText} updateLink={updateLink}>
      <PageContext.Provider value={{ page, setPage: go }}>
        <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800">
          <Header texts={texts} />
          {loading ? (
            <main className="grid flex-1 place-items-center text-sm text-slate-400">
              Загрузка…
            </main>
          ) : error ? (
            <main className="grid flex-1 place-items-center px-4">
              <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
                {error}
              </div>
            </main>
          ) : (
            <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">
              <SectionBody
                page={page}
                texts={texts}
                links={links}
                news={news}
                articles={articles}
                quiz={quiz}
                refresh={refresh}
              />
            </main>
          )}
          <Footer texts={texts} />
        </div>
      </PageContext.Provider>
    </EditableProvider>
  );
}

export default function App() {
  return <Shell />;
}
