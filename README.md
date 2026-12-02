# RUSTFORGE — Vercel Serverless Edition

Адаптивный демо-сайт с бесплатными виртуальными кейсами, симуляцией апгрейда, инвентарём и входом через Steam OpenID. Серверная часть рассчитана на Vercel Functions, данные пользователей и сессии хранятся во внешнем PostgreSQL (Neon).

## Что изменено
- Удалены `better-sqlite3` и SQLite-файлы, которые несовместимы с постоянным хранением на Vercel.
- Express-приложение экспортируется из `api/index.js` как serverless function — `app.listen()` на Vercel не вызывается.
- Пользователи и виртуальный баланс хранятся в PostgreSQL.
- Сессии хранятся в PostgreSQL через `connect-pg-simple`.
- Ежедневный бонус начисляется атомарным SQL-запросом, чтобы параллельные запросы не могли получить бонус дважды.
- `/api/health` проверяет подключение к базе данных.
- Node.js закреплён на 22.x.

## Подготовка Neon PostgreSQL
1. Создай проект PostgreSQL в Neon: https://neon.tech/.
2. В панели Neon скопируй **pooled connection string** (соединение с `-pooler` в hostname).
3. В Vercel открой Project → Settings → Environment Variables и добавь:
   - `DATABASE_URL` — pooled connection string Neon;
   - `SESSION_SECRET` — длинная случайная строка минимум 32 символа;
   - `STEAM_API_KEY` — Steam Web API key;
   - `BASE_URL` — точный HTTPS адрес сайта, например `https://имя-проекта.vercel.app`.
4. Добавь переменные для Production (и Preview, если нужно тестировать Preview-деплои).
5. В Steam OpenID используй callback: `https://имя-проекта.vercel.app/auth/steam/return`.
6. В Vercel → Settings → General → Node.js Version выбери 22.x.

Таблицы `users` и `user_sessions` создаются приложением автоматически при первом запросе. Ручной SQL запускать не требуется.

## Публикация
1. Распакуй архив и загрузи файлы проекта в GitHub-репозиторий, подключённый к Vercel, заменив старую версию.
2. Убедись, что Root Directory у проекта — корень репозитория (там, где `package.json` и `vercel.json`).
3. Build Command можно оставить пустой/по умолчанию; команда сборки не нужна.
4. Выполни Redeploy после добавления переменных окружения.
5. Проверь `https://имя-проекта.vercel.app/api/health`. Ожидаемый ответ: `{"ok":true,"database":"connected"}`.

## Локальный запуск
1. Установи Node.js 22.x.
2. Выполни `npm install`.
3. Скопируй `.env.example` в `.env` и заполни значения. Для Steam OpenID нужен публичный HTTPS URL; локальный `localhost` не является корректным Steam callback для публичной авторизации.
4. Выполни `npm start`.

## Важно
- Не публикуй `.env`, `DATABASE_URL`, Steam API key или `SESSION_SECRET` и не добавляй их в Git.
- После первого запроса приложение автоматически создаёт таблицы в Neon. Если соединение не работает, проверь `DATABASE_URL`, доступность Neon и логи Vercel Function.
- Инвентарь кейсов в текущем фронтенде остаётся локальным в браузере и не синхронизируется между устройствами; серверными являются Steam-профиль, баланс и ежедневный бонус.
- Это только бесплатная демонстрация: нет денежных пополнений, ставок, покупки или вывода предметов, торговли и обмена на реальные скины. Виртуальные очки и предметы не имеют денежной стоимости.
- Неофициальный фан-проект; не связан с Facepunch, Valve или RustGrade.
