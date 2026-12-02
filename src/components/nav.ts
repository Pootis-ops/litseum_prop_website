export type PageId =
  | 'home'
  | 'news'
  | 'leadership'
  | 'constitution'
  | 'ogp'
  | 'contacts';

export const NAV: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Главная' },
  { id: 'news', label: 'Новости' },
  { id: 'leadership', label: 'Руководство' },
  { id: 'constitution', label: 'Конституция' },
  { id: 'ogp', label: 'ОГП' },
  { id: 'contacts', label: 'Контакты' },
];
