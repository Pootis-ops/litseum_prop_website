import { createClient } from '@supabase/supabase-js';

const env = import.meta.env as unknown as Record<string, string | undefined>;

const supabaseUrl = env.VITE_SUPABASE_URL ?? env.SUPABASE_URL ?? '';
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY ?? env.SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL or anon key is missing.');
}

export const supabase = createClient(
  supabaseUrl || 'http://localhost:54321',
  supabaseAnonKey || 'public-anon-key-placeholder',
);

export type SiteText = { key: string; value: string };
export type NewsPost = {
  id: string;
  title: string;
  body: string;
  image_url: string | null;
  published: boolean;
  created_at: string;
};
export type ConstitutionArticle = {
  article_number: number;
  chapter_title: string;
  paragraphs: string;
  updated_at: string;
};
export type QuizQuestion = {
  id: string;
  section: 'constitution' | 'ogp';
  question: string;
  options: string;
  correct_index: number;
};
export type SiteLink = { key: string; url: string };
