# tech-interview-chat

SPA-приложение «Чат» в формате `pnpm`-монорепозитория с фронтендом на React 19 / React Router v8, Node.js бэкендом на Fastify и встроенной SQLite (`node:sqlite`), а также общей библиотекой типов и схем валидации (`zod`).

## Возможности

- Сайдбар со списком чатов, поиском, вкладками **«Все» / «Избранные»** и счётчиком непрочитанных сообщений.
- Навигация между чатами по URL `/chat/:id` с адаптивным отображением на мобильных устройствах.
- Окно чата с историей сообщений, скелетонами загрузки, обработкой ошибок (с кнопкой «Повторить»), автоскроллом и индикатором печати бота.
- Создание новых чатов через модальное окно.
- Переключатель темы (**Светлая / Тёмная / Системная**) без моргания при загрузке (inline-скрипт в `<head>` + `localStorage`).
- Toast-уведомления о новых сообщениях в неактивных чатах с переходом в нужный чат по кнопке **«Открыть»**.
- Единая валидация на фронтенде и бэкенде через общие `Zod`-схемы из `@tech-interview-chat/shared`.
- Сохранение чатов, сообщений, избранного и статуса прочтения в SQLite с миграциями и начальными данными (seed).
- Автоматический fallback на локальный мок-слой (`mockChatApi.ts`), если сервер API недоступен (с баннером офлайн-режима и кнопкой **«Повторить»** для повторного подключения).

## Структура монорепозитория

```text
.
├── apps/
│   ├── web/                 # Frontend (React 19, React Router v8, Zustand, shadcn/ui, Tailwind v4)
│   └── api/                 # Backend (Fastify 5, TypeScript, node:sqlite)
├── packages/
│   └── shared/              # Общие TypeScript-типы, DTO и Zod-схемы валидации
├── biome.json               # Конфиг линтера и форматтера Biome (4 пробела)
├── package.json             # Корневые скрипты монорепо
└── pnpm-workspace.yaml
```

## Принятые решения и выбор стека

- **pnpm workspaces** — единый `pnpm-lock.yaml`, строгая изоляция зависимостей и топологический порядок сборки (`shared` → `api`, `web`).
- **React 19 + React Router v8** — современный компонентный подход, вложенные маршруты (`/`, `/chat/:id`) и типобезопасные параметры роутов.
- **Zustand v5** — лёгкий store без лишнего boilerplate для списка чатов, сообщений, фильтров, активного чата и уведомлений.
- **shadcn/ui (radix-nova) + Tailwind CSS v4** — доступные примитивы Radix UI, единая дизайн-система и встроенная поддержка тем.
- **Fastify 5** — быстрый и типизированный HTTP-фреймворк с чистым разделением на слои:
  - `routes/` — HTTP-маршруты и валидация `params` / `query` / `body`;
  - `services/` — бизнес-логика;
  - `repositories/` — доступ к данным (`ChatRepository`, реализация `SqliteChatRepository` и базовая `InMemoryChatRepository`);
  - `db/` — подключение к SQLite, миграции и начальное заполнение (seed).
- **`node:sqlite` (`DatabaseSync`)** — встроенный в Node.js 26 SQLite-драйвер: даёт полноценную персистентную БД и SQL-миграции без компиляции нативных модулей и запуска Docker.
- **Zod v4 в `packages/shared`** — единый источник правды для runtime-валидации и TypeScript-типов (`z.infer`) одновременно на клиенте и сервере.
- **Biome** — единый быстрый линтер и форматтер, работающий независимо от версии TypeScript (проект использует TypeScript 7.1).

## Требования

- **Node.js 26+** (используется встроенный `node:sqlite`)
- **pnpm 11+**

## Запуск проекта

1. Установить зависимости из корня репозитория:

```bash
pnpm install
```

2. Собрать общий пакет `@tech-interview-chat/shared` (при первом запуске):

```bash
pnpm --filter @tech-interview-chat/shared build
```

3. Запустить одновременно API и фронтенд в dev-режиме:

```bash
pnpm dev
```

По умолчанию:
- Frontend: `http://localhost:5173` (проксирует `/api` и `/health` на `http://localhost:3001`)
- Backend API: `http://localhost:3001`
- Файл БД: `apps/api/data/chat.sqlite` (создаётся и наполняется автоматически при первом запуске)

### Остальные команды

| Команда | Описание |
| --- | --- |
| `pnpm dev` | Запуск одновременно фронтенда и бэкенда |
| `pnpm dev:web` | Запуск только фронтенда |
| `pnpm dev:api` | Запуск только бэкенда (`tsx watch`) |
| `pnpm build` | Сборка всех пакетов (`shared`, `api`, `web`) |
| `pnpm start:web` | Запуск собранного фронтенда |
| `pnpm start:api` | Запуск собранного бэкенда |
| `pnpm typecheck` | Проверка типов во всех пакетах |
| `pnpm lint` | Проверка кода через Biome |
| `pnpm lint:fix` | Автоисправление замечаний линтера |
| `pnpm format` | Форматирование кода (4 пробела) |
| `pnpm check` | Полная проверка Biome (lint + format + imports) |

### Переменные окружения

**Backend (`apps/api`)**
- `PORT` — порт сервера (по умолчанию `3001`)
- `HOST` — хост (по умолчанию `0.0.0.0`)
- `CORS_ORIGIN` — разрешённый CORS origin (по умолчанию `true`)
- `DATABASE_PATH` — путь к SQLite-файлу (по умолчанию `apps/api/data/chat.sqlite`; можно передать `:memory:`)

**Frontend (`apps/web`)**
- `VITE_API_URL` — базовый URL API (если не задан, используются относительные запросы `/api/...`)
- `API_PROXY_TARGET` — цель dev-прокси Vite (по умолчанию `http://localhost:3001`)

## Деплой на Render

В корне подготовлены [render.yaml](render.yaml) (Blueprint для обоих сервисов: `tech-interview-chat-api` и `tech-interview-chat-web`) и [.node-version](.node-version) (`26`).

1. Запушьте репозиторий в GitHub.
2. В Render выберите **New → Blueprint** и подключите репозиторий.
3. Заполните переменные окружения:
   - для `tech-interview-chat-api`: `CORS_ORIGIN` (URL фронтенда; поддерживается список через запятую);
   - для `tech-interview-chat-web`: `VITE_API_URL` (URL бэкенда — встраивается во время `build`, поэтому после изменения нужно пересобрать `web`).

> На бесплатном тарифе Render файловая система эфемерная (SQLite пересоздастся с seed-данными при редеплое/рестарте). Для постоянного хранения подключите Render Disk (`DATABASE_PATH=/var/data/chat.sqlite`) или внешнюю БД.

## API

| Метод | Путь | Описание |
| --- | --- | --- |
| `GET` | `/health` | Проверка состояния сервиса |
| `GET` | `/api/chats` | Список всех чатов |
| `POST` | `/api/chats` | Создание нового чата (`title`, `description?`) |
| `GET` | `/api/chats/:id/messages?limit=&cursor=` | История сообщений с курсорной пагинацией |
| `POST` | `/api/chats/:id/messages` | Отправка сообщения (`text`) |
| `POST` | `/api/chats/:id/bot-reply` | Генерация и сохранение ответа бота (`userText`) |
| `PATCH` | `/api/chats/:id/favorite` | Переключение статуса «Избранный» |
| `PATCH` | `/api/chats/:id/read` | Сброс счётчика непрочитанных сообщений |

### Единый формат ошибок

```json
{
    "error": {
        "code": "VALIDATION_ERROR",
        "message": "Введите текст сообщения перед отправкой",
        "details": [
            {
                "field": "text",
                "message": "Введите текст сообщения перед отправкой"
            }
        ]
    }
}
```

Возможные коды: `VALIDATION_ERROR` (400), `NOT_FOUND` (404), `INTERNAL_ERROR` (500).

## Что не успели сделать / планы на развитие

- **Realtime-доставка сообщений** через WebSocket или SSE (сейчас ответ бота запрашивается отдельным HTTP-запросом `POST /api/chats/:id/bot-reply`).
- **Подгрузка старых сообщений в UI** по кнопке/скроллу (курсорная пагинация на API уже реализована).
- **Виртуальный скролл** для длинных списков сообщений и чатов (например, `@tanstack/react-virtual`).
- **OpenAPI / Swagger** документация для `apps/api`.
- **Аутентификация** и привязка сообщений к пользователям (сейчас автор сообщений — `"Вы"`).
- **Unit-, компонентные и API-тесты** (например, `Vitest` + `React Testing Library` + Fastify `app.inject()`).
- **Docker Compose** и актуализация `apps/web/Dockerfile` под `pnpm`-монорепо + `Dockerfile` для `apps/api`.
- *(CI-проверки `lint`, `build`, `typecheck` уже настроены в [`.github/workflows/ci.yml`](.github/workflows/ci.yml), автодеплой — через [render.yaml](render.yaml).)*
