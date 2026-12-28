import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

interface Migration {
    id: string;
    sql: string;
}

const MIGRATIONS: Migration[] = [
    {
        id: "001_init",
        sql: `
            CREATE TABLE IF NOT EXISTS chats (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                avatar_text TEXT NOT NULL,
                avatar_color TEXT NOT NULL,
                is_favorite INTEGER NOT NULL DEFAULT 0,
                last_message_text TEXT NOT NULL,
                last_message_at TEXT NOT NULL,
                unread_count INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS messages (
                seq INTEGER PRIMARY KEY AUTOINCREMENT,
                id TEXT NOT NULL UNIQUE,
                chat_id TEXT NOT NULL,
                sender TEXT NOT NULL CHECK (sender IN ('user', 'bot')),
                author_name TEXT NOT NULL,
                text TEXT NOT NULL,
                created_at TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'sent',
                FOREIGN KEY (chat_id) REFERENCES chats(id) ON DELETE CASCADE
            );

            CREATE INDEX IF NOT EXISTS idx_messages_chat_seq
                ON messages(chat_id, seq);
        `,
    },
];

const SEED_CHATS = [
    {
        id: "general",
        title: "Общий чат",
        description: "Командные объявления и быстрые вопросы",
        avatarText: "ОЧ",
        avatarColor: "bg-indigo-600",
        isFavorite: 1,
        lastMessageText: "Отлично, начинаем ревью прототипа сегодня после обеда.",
        lastMessageAt: "2026-12-24T14:20:00.000Z",
        unreadCount: 2,
    },
    {
        id: "frontend",
        title: "Фронтенд команда",
        description: "Обсуждение React, роутинга и UI-компонентов",
        avatarText: "ФК",
        avatarColor: "bg-sky-600",
        isFavorite: 1,
        lastMessageText: "Zustand уже подключён, осталось разбить компоненты.",
        lastMessageAt: "2026-12-24T13:45:00.000Z",
        unreadCount: 0,
    },
    {
        id: "ideas",
        title: "Идеи для проекта",
        description: "Фичи, UX-улучшения и бэклог",
        avatarText: "ИП",
        avatarColor: "bg-amber-600",
        isFavorite: 0,
        lastMessageText: "Можно добавить виртуальный скролл для длинных тредов.",
        lastMessageAt: "2026-12-24T11:10:00.000Z",
        unreadCount: 0,
    },
    {
        id: "bot-helper",
        title: "Бот-помощник",
        description: "Автоматические ответы и быстрые подсказки",
        avatarText: "БП",
        avatarColor: "bg-emerald-600",
        isFavorite: 0,
        lastMessageText: "Привет! Напиши любое сообщение — отвечу через секунду.",
        lastMessageAt: "2026-12-24T10:05:00.000Z",
        unreadCount: 0,
    },
    {
        id: "api-design",
        title: "Архитектура API",
        description: "Контракт REST/WebSocket и схема БД",
        avatarText: "АР",
        avatarColor: "bg-violet-600",
        isFavorite: 0,
        lastMessageText: "Для сообщений сразу заложим курсорную пагинацию.",
        lastMessageAt: "2026-12-23T18:30:00.000Z",
        unreadCount: 0,
    },
];

const SEED_MESSAGES = [
    {
        id: "m-gen-1",
        chatId: "general",
        sender: "bot",
        authorName: "Команда",
        text: "Добро пожаловать в приложение «Чат»! Данные теперь хранятся в SQLite через Node.js API.",
        createdAt: "2026-12-24T14:05:00.000Z",
    },
    {
        id: "m-gen-2",
        chatId: "general",
        sender: "user",
        authorName: "Вы",
        text: "Супер, давайте проверим навигацию /chat/:id и сохранение сообщений после перезагрузки.",
        createdAt: "2026-12-24T14:12:00.000Z",
    },
    {
        id: "m-gen-3",
        chatId: "general",
        sender: "bot",
        authorName: "Команда",
        text: "Отлично, начинаем ревью прототипа сегодня после обеда.",
        createdAt: "2026-12-24T14:20:00.000Z",
    },
    {
        id: "m-fe-1",
        chatId: "frontend",
        sender: "bot",
        authorName: "Алексей (Frontend)",
        text: "Как планируем хранить список чатов и сообщений?",
        createdAt: "2026-12-24T13:30:00.000Z",
    },
    {
        id: "m-fe-2",
        chatId: "frontend",
        sender: "user",
        authorName: "Вы",
        text: "Zustand уже подключён, осталось разбить компоненты.",
        createdAt: "2026-12-24T13:45:00.000Z",
    },
    {
        id: "m-id-1",
        chatId: "ideas",
        sender: "bot",
        authorName: "Мария (Design)",
        text: "Можно добавить виртуальный скролл для длинных тредов.",
        createdAt: "2026-12-24T11:10:00.000Z",
    },
    {
        id: "m-bot-1",
        chatId: "bot-helper",
        sender: "bot",
        authorName: "Бот",
        text: "Привет! Напиши любое сообщение — отвечу через секунду.",
        createdAt: "2026-12-24T10:05:00.000Z",
    },
    {
        id: "m-api-1",
        chatId: "api-design",
        sender: "bot",
        authorName: "Дмитрий (Backend)",
        text: "Слой chatApi.ts работает с реальным REST API и SQLite.",
        createdAt: "2026-12-23T18:15:00.000Z",
    },
    {
        id: "m-api-2",
        chatId: "api-design",
        sender: "user",
        authorName: "Вы",
        text: "Для сообщений сразу заложим курсорную пагинацию.",
        createdAt: "2026-12-23T18:30:00.000Z",
    },
];

function runMigrations(db: DatabaseSync) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            id TEXT PRIMARY KEY,
            applied_at TEXT NOT NULL
        );
    `);

    const checkMigration = db.prepare(
        "SELECT id FROM schema_migrations WHERE id = ?",
    );
    const markMigration = db.prepare(
        "INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)",
    );

    for (const migration of MIGRATIONS) {
        if (checkMigration.get(migration.id)) {
            continue;
        }
        db.exec("BEGIN");
        try {
            db.exec(migration.sql);
            markMigration.run(migration.id, new Date().toISOString());
            db.exec("COMMIT");
        } catch (error) {
            db.exec("ROLLBACK");
            throw error;
        }
    }
}

function seedIfEmpty(db: DatabaseSync) {
    const row = db
        .prepare("SELECT COUNT(*) AS count FROM chats")
        .get() as { count: number };

    if (row.count > 0) {
        return;
    }

    const insertChat = db.prepare(`
        INSERT INTO chats (
            id, title, description, avatar_text, avatar_color,
            is_favorite, last_message_text, last_message_at, unread_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMessage = db.prepare(`
        INSERT INTO messages (
            id, chat_id, sender, author_name, text, created_at, status
        ) VALUES (?, ?, ?, ?, ?, ?, 'sent')
    `);

    db.exec("BEGIN");
    try {
        for (const chat of SEED_CHATS) {
            insertChat.run(
                chat.id,
                chat.title,
                chat.description,
                chat.avatarText,
                chat.avatarColor,
                chat.isFavorite,
                chat.lastMessageText,
                chat.lastMessageAt,
                chat.unreadCount,
            );
        }

        for (const msg of SEED_MESSAGES) {
            insertMessage.run(
                msg.id,
                msg.chatId,
                msg.sender,
                msg.authorName,
                msg.text,
                msg.createdAt,
            );
        }

        db.exec("COMMIT");
    } catch (error) {
        db.exec("ROLLBACK");
        throw error;
    }
}

export function createDatabase(
    dbPath = process.env.DATABASE_PATH ??
        path.resolve(process.cwd(), "data/chat.sqlite"),
): DatabaseSync {
    if (dbPath !== ":memory:") {
        mkdirSync(path.dirname(dbPath), { recursive: true });
    }

    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA foreign_keys = ON;");
    if (dbPath !== ":memory:") {
        db.exec("PRAGMA journal_mode = WAL;");
    }

    runMigrations(db);
    seedIfEmpty(db);

    return db;
}
