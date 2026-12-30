import type { Chat, Message } from "~/types/chat";
import { getInitials } from "~/utils/formatTime";

const AVATAR_COLORS = [
    "bg-indigo-600",
    "bg-emerald-600",
    "bg-amber-600",
    "bg-rose-600",
    "bg-sky-600",
    "bg-violet-600",
];

const SEED_CHATS: Chat[] = [
    {
        id: "general",
        title: "Общий чат",
        description: "Командные объявления и быстрые вопросы",
        avatarText: "ОЧ",
        avatarColor: "bg-indigo-600",
        isFavorite: true,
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
        isFavorite: true,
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
        isFavorite: false,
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
        isFavorite: false,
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
        isFavorite: false,
        lastMessageText: "Для сообщений сразу заложим курсорную пагинацию.",
        lastMessageAt: "2026-12-23T18:30:00.000Z",
        unreadCount: 0,
    },
];

const SEED_MESSAGES: Record<string, Message[]> = {
    general: [
        {
            id: "m-gen-1",
            chatId: "general",
            sender: "bot",
            authorName: "Команда",
            text: "Сервер сейчас недоступен — включён локальный резервный режим с мок-данными.",
            createdAt: "2026-12-24T14:05:00.000Z",
            status: "sent",
        },
        {
            id: "m-gen-2",
            chatId: "general",
            sender: "user",
            authorName: "Вы",
            text: "Супер, давайте проверим навигацию /chat/:id и отправку сообщений.",
            createdAt: "2026-12-24T14:12:00.000Z",
            status: "sent",
        },
        {
            id: "m-gen-3",
            chatId: "general",
            sender: "bot",
            authorName: "Команда",
            text: "Отлично, начинаем ревью прототипа сегодня после обеда.",
            createdAt: "2026-12-24T14:20:00.000Z",
            status: "sent",
        },
    ],
    frontend: [
        {
            id: "m-fe-1",
            chatId: "frontend",
            sender: "bot",
            authorName: "Алексей (Frontend)",
            text: "Как планируем хранить список чатов и сообщений?",
            createdAt: "2026-12-24T13:30:00.000Z",
            status: "sent",
        },
        {
            id: "m-fe-2",
            chatId: "frontend",
            sender: "user",
            authorName: "Вы",
            text: "Zustand уже подключён, осталось разбить компоненты.",
            createdAt: "2026-12-24T13:45:00.000Z",
            status: "sent",
        },
    ],
    ideas: [
        {
            id: "m-id-1",
            chatId: "ideas",
            sender: "bot",
            authorName: "Мария (Design)",
            text: "Можно добавить виртуальный скролл для длинных тредов.",
            createdAt: "2026-12-24T11:10:00.000Z",
            status: "sent",
        },
    ],
    "bot-helper": [
        {
            id: "m-bot-1",
            chatId: "bot-helper",
            sender: "bot",
            authorName: "Бот",
            text: "Привет! Напиши любое сообщение — отвечу через секунду (локальный режим).",
            createdAt: "2026-12-24T10:05:00.000Z",
            status: "sent",
        },
    ],
    "api-design": [
        {
            id: "m-api-1",
            chatId: "api-design",
            sender: "bot",
            authorName: "Дмитрий (Backend)",
            text: "Слой chatApi.ts автоматически переключается на мок-слой, если API недоступен.",
            createdAt: "2026-12-23T18:15:00.000Z",
            status: "sent",
        },
        {
            id: "m-api-2",
            chatId: "api-design",
            sender: "user",
            authorName: "Вы",
            text: "Для сообщений сразу заложим курсорную пагинацию.",
            createdAt: "2026-12-23T18:30:00.000Z",
            status: "sent",
        },
    ],
};

const BOT_REPLIES = [
    "Принято! Сообщение обработано локальным мок-слоем (сервер недоступен).",
    "Хорошая идея — как только сервер поднимется, данные пойдут в SQLite.",
    "Записал локально. Нажми «Повторить» в сайдбаре, чтобы снова проверить API.",
    "Понял! Попробуй создать новый чат через кнопку «Новый» в сайдбаре.",
];

let chatsDb: Chat[] = SEED_CHATS.map((chat) => ({ ...chat }));
let messagesDb: Record<string, Message[]> = Object.fromEntries(
    Object.entries(SEED_MESSAGES).map(([chatId, msgs]) => [
        chatId,
        msgs.map((msg) => ({ ...msg })),
    ]),
);

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function createId(prefix: string): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const mockChatApi = {
    async getChats(): Promise<Chat[]> {
        await delay(200);
        return chatsDb.map((chat) => ({ ...chat }));
    },

    async getMessages(chatId: string): Promise<Message[]> {
        await delay(180);
        const exists = chatsDb.some((chat) => chat.id === chatId);
        if (!exists) {
            throw new Error("Чат не найден");
        }
        return (messagesDb[chatId] ?? []).map((msg) => ({ ...msg }));
    },

    async sendMessage(chatId: string, text: string): Promise<Message> {
        const trimmed = text.trim();
        if (!trimmed) {
            throw new Error("Введите текст сообщения перед отправкой");
        }

        await delay(250);

        const chat = chatsDb.find((item) => item.id === chatId);
        if (!chat) {
            throw new Error("Чат не найден");
        }

        const message: Message = {
            id: createId("msg"),
            chatId,
            sender: "user",
            authorName: "Вы",
            text: trimmed,
            createdAt: new Date().toISOString(),
            status: "sent",
        };

        messagesDb = {
            ...messagesDb,
            [chatId]: [...(messagesDb[chatId] ?? []), message],
        };

        chatsDb = chatsDb.map((item) =>
            item.id === chatId
                ? {
                    ...item,
                    lastMessageText: trimmed,
                    lastMessageAt: message.createdAt,
                    unreadCount: 0,
                }
                : item,
        );

        return { ...message };
    },

    async requestBotReply(chatId: string, userText: string): Promise<Message> {
        await delay(1000);

        const chat = chatsDb.find((item) => item.id === chatId);
        if (!chat) {
            throw new Error("Чат не найден");
        }

        const replyText =
            chatId === "bot-helper"
                ? `Эхо-ответ (локально): «${userText.trim()}».`
                : BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)];

        const reply: Message = {
            id: createId("bot"),
            chatId,
            sender: "bot",
            authorName: chatId === "bot-helper" ? "Бот" : chat.title,
            text: replyText,
            createdAt: new Date().toISOString(),
            status: "sent",
        };

        messagesDb = {
            ...messagesDb,
            [chatId]: [...(messagesDb[chatId] ?? []), reply],
        };

        chatsDb = chatsDb.map((item) =>
            item.id === chatId
                ? {
                    ...item,
                    lastMessageText: replyText,
                    lastMessageAt: reply.createdAt,
                    unreadCount: item.unreadCount + 1,
                }
                : item,
        );

        return { ...reply };
    },

    async createChat(title: string, description = ""): Promise<Chat> {
        const trimmedTitle = title.trim();
        if (!trimmedTitle) {
            throw new Error("Укажите название чата");
        }

        await delay(200);

        const id = createId("chat");
        const now = new Date().toISOString();
        const color = AVATAR_COLORS[chatsDb.length % AVATAR_COLORS.length];

        const newChat: Chat = {
            id,
            title: trimmedTitle,
            description: description.trim() || "Новый диалог",
            avatarText: getInitials(trimmedTitle),
            avatarColor: color,
            isFavorite: false,
            lastMessageText: "Чат создан. Напишите первое сообщение!",
            lastMessageAt: now,
            unreadCount: 0,
        };

        const welcomeMessage: Message = {
            id: createId("msg"),
            chatId: id,
            sender: "bot",
            authorName: "Система",
            text: `Чат «${trimmedTitle}» создан (локальный режим).`,
            createdAt: now,
            status: "sent",
        };

        chatsDb = [newChat, ...chatsDb];
        messagesDb = {
            ...messagesDb,
            [id]: [welcomeMessage],
        };

        return { ...newChat };
    },

    async toggleFavorite(chatId: string): Promise<Chat> {
        await delay(100);
        const target = chatsDb.find((item) => item.id === chatId);
        if (!target) {
            throw new Error("Чат не найден");
        }

        const updated: Chat = { ...target, isFavorite: !target.isFavorite };
        chatsDb = chatsDb.map((item) => (item.id === chatId ? updated : item));
        return updated;
    },

    async markRead(chatId: string): Promise<Chat> {
        const target = chatsDb.find((item) => item.id === chatId);
        if (!target) {
            throw new Error("Чат не найден");
        }

        const updated: Chat = { ...target, unreadCount: 0 };
        chatsDb = chatsDb.map((item) => (item.id === chatId ? updated : item));
        return updated;
    },
};
