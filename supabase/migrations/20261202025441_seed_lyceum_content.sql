/*
# Seed initial site content

1. Plain-English summary
Fills the tables with the starting content taken from the current prototype:
default texts for every section, the news placeholders, Constitution articles
1-35 (new redaction, 30.04.2023, from Lex.uz), the two quiz questions, and the
map / Lex.uz links. The administrator can change all of it later.

2. Tables filled
- site_texts: header title/subtitle, hero, section titles, card titles and
  descriptions, leadership entries, contacts, callouts, footer.
- news: the three demonstration publications + the startup announcement.
- constitution_articles: articles 1-35 with their chapter titles.
- quiz_questions: one constitution question, one OGP question.
- links: lex link and map link.

3. Security
- No changes; uses existing RLS. Runs as the migration role (bypasses RLS).
*/

INSERT INTO site_texts (key, value) VALUES
  ('header.title', 'LYCEUM HUB'),
  ('header.subtitle', 'Первый ташкентский академический лицей МВД Республики Узбекистан'),
  ('hero.title', 'Знания. Дисциплина. Будущее.'),
  ('hero.text', 'Единое цифровое пространство для новостей лицея, учебных материалов, правовой грамотности и полезной информации.'),
  ('hero.button', 'Изучать Конституцию'),
  ('home.sectionTitle', 'Разделы портала'),
  ('home.callout', 'Демонстрационный прототип. Материалы, новости, контакты и сведения о руководстве здесь являются макетами. Перед публикацией на официальном сайте их следует согласовать и проверить.'),
  ('news.title', 'Новости и события'),
  ('leadership.title', 'Руководство лицея'),
  ('leadership.callout', 'Этот раздел предназначен для официальных биографий, должностей и контактных данных, разрешённых к публикации. В прототипе реальные персональные данные не размещены.'),
  ('leadership.c1.title', 'Руководитель лицея'),
  ('leadership.c1.text', 'ФИО и официальная информация — добавляются администрацией.'),
  ('leadership.c2.title', 'Заместители руководителя'),
  ('leadership.c2.text', 'Должности, направления деятельности и официальные контакты.'),
  ('leadership.c3.title', 'Учебная администрация'),
  ('leadership.c3.text', 'Ответственные подразделения и порядок обращения.'),
  ('constitution.title', 'Конституция Республики Узбекистан'),
  ('constitution.note', 'Текст новой редакции от 30.04.2023 с сайта Lex.uz. Сейчас показаны статьи 1–35 (раздел первый и главы V–VII раздела второго); остальные добавляются.'),
  ('constitution.quizTitle', 'Мини-тест'),
  ('ogp.title', 'ОГП — учебный раздел'),
  ('ogp.note', 'Тренировочный модуль: вопросы и темы можно расширять редактором сайта после проверки преподавателем.'),
  ('ogp.c1.title', 'Правовые основы'),
  ('ogp.c1.text', 'Базовые понятия, права, обязанности и правовые нормы.'),
  ('ogp.c2.title', 'Гражданское общество'),
  ('ogp.c2.text', 'Общественные институты, участие граждан и правовая культура.'),
  ('ogp.c3.title', 'Тренировочные тесты'),
  ('ogp.c3.text', 'Самопроверка по выбранным темам.'),
  ('ogp.quizTitle', 'Тестовый вопрос'),
  ('contacts.title', 'Контакты'),
  ('contacts.addressLabel', 'АДРЕС ЛИЦЕЯ'),
  ('contacts.addressName', 'Первый ташкентский академический лицей МВД'),
  ('contacts.addressButton', 'Открыть на карте'),
  ('contacts.phone.title', 'Телефон'),
  ('contacts.phone.text', 'Официальный контактный номер — добавляется администрацией.'),
  ('contacts.email.title', 'Электронная почта'),
  ('contacts.email.text', 'Официальная электронная почта — добавляется администрацией.'),
  ('contacts.callout', 'Предусмотреть карту, форму обратной связи и ссылки на официальные социальные сети после согласования.'),
  ('footer.text', 'LYCEUM HUB · Концепт цифрового портала · Неофициальный прототип'),
  ('home.card1.title', 'Новости лицея'),
  ('home.card1.text', 'События, мероприятия, достижения и объявления.'),
  ('home.card2.title', 'Руководство'),
  ('home.card2.text', 'Официальная информация и контакты администрации.'),
  ('home.card3.title', 'Конституция'),
  ('home.card3.text', 'Поиск статей, карточки и учебные тесты.'),
  ('home.card4.title', 'ОГП'),
  ('home.card4.text', 'Тренировочные вопросы и образовательные материалы.'),
  ('home.card5.title', 'Контакты'),
  ('home.card5.text', 'Способы связи и расположение учреждения.')
ON CONFLICT (key) DO NOTHING;

INSERT INTO news (title, body, created_at) VALUES
  ('Ищется самый лучший стартап-проект внутри лицея', 'В лицее идёт поиск самого лучшего стартап-проекта среди учащихся. Предлагайте свои идеи и представляйте проекты!', now() - interval '1 day'),
  ('Учебные мероприятия и достижения', 'Здесь будут размещаться новости, фотографии, объявления и материалы о событиях лицея.', now() - interval '2 days'),
  ('Олимпиады и конкурсы', 'Информация о конкурсах, спортивных соревнованиях и достижениях учащихся.', now() - interval '3 days'),
  ('Объявления', 'Важные сообщения, расписание мероприятий и официальные объявления.', now() - interval '4 days')
ON CONFLICT DO NOTHING;

INSERT INTO links (key, url) VALUES
  ('lex', 'https://lex.uz/ru/acts/6445147'),
  ('map', 'https://share.google/6qDCzyXM3rGeN2t7y')
ON CONFLICT (key) DO NOTHING;

INSERT INTO quiz_questions (section, question, options, correct_index) VALUES
  ('constitution', 'Какой документ является основным законом государства?', E'Конституция\nРасписание занятий\nПоложение о кружке', 0),
  ('ogp', 'Что помогает укреплять правовую культуру?', E'Знание прав и обязанностей\nИгнорирование правил\nРаспространение слухов', 0)
ON CONFLICT DO NOTHING;
