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
      text: "Добро пожаловать в прототип приложения «Чат»! Здесь можно переключаться между диалогами и тестировать отправку сообщений.",
      createdAt: "2026-12-24T14:05:00.000Z",
      status: "sent",
    },
    {
      id: "m-gen-2",
      chatId: "general",
      sender: "user",
      authorName: "Вы",
      text: "Супер, давайте сначала проверим базовую структуру и навигацию /chat/:id.",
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
      text: "Привет! Напиши любое сообщение — отвечу через секунду.",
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
      text: "Слой chatApi.ts сделаем с таким же контрактом, как будущий REST API.",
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
  "Принято! Сообщение успешно обработано мок-слоем.",
  "Хорошая идея — это легко вынести в отдельный модуль.",
  "Записал. Когда подключим реальный backend, этот ответ будет приходить с сервера.",
  "Понял! Попробуй создать новый чат через кнопку «+» в сайдбаре.",
];

// In-memory mock database that mirrors future backend state.
let chatsDb: Chat[] = SEED_CHATS.map((chat) => ({ ...chat }));
let messagesDb: Record<string, Message[]> = Object.fromEntries(
  Object.entries(SEED_MESSAGES).map(([chatId, msgs]) => [
    chatId,
    msgs.map((m) => ({ ...m })),
  ]),
);

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Synchronous initial snapshot used so SSR and initial client render match.
 */
export function getInitialChatsSnapshot(): Chat[] {
  return SEED_CHATS.map((chat) => ({ ...chat }));
}

export function getInitialMessagesSnapshot(): Record<string, Message[]> {
  return Object.fromEntries(
    Object.entries(SEED_MESSAGES).map(([chatId, msgs]) => [
      chatId,
      msgs.map((m) => ({ ...m })),
    ]),
  );
}

/**
 * Async service layer designed to be replaced with fetch/WebSocket calls later.
 */
export const chatApi = {
  async getChats(): Promise<Chat[]> {
    await delay(250);
    return chatsDb.map((chat) => ({ ...chat }));
  },

  async getMessages(chatId: string): Promise<Message[]> {
    await delay(220);
    const exists = chatsDb.some((c) => c.id === chatId);
    if (!exists) {
      throw new Error("Чат не найден");
    }
    return (messagesDb[chatId] ?? []).map((m) => ({ ...m }));
  },

  async sendMessage(chatId: string, text: string): Promise<Message> {
    const trimmed = text.trim();
    if (!trimmed) {
      throw new Error("Сообщение не может быть пустым");
    }

    await delay(300);

    const chat = chatsDb.find((c) => c.id === chatId);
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

    chatsDb = chatsDb.map((c) =>
      c.id === chatId
        ? {
            ...c,
            lastMessageText: trimmed,
            lastMessageAt: message.createdAt,
            unreadCount: 0,
          }
        : c,
    );

    return { ...message };
  },

  async requestBotReply(chatId: string, userText: string): Promise<Message> {
    await delay(1100);

    const chat = chatsDb.find((c) => c.id === chatId);
    if (!chat) {
      throw new Error("Чат не найден");
    }

    const replyText =
      chatId === "bot-helper"
        ? `Эхо-ответ: «${userText.trim()}». Могу помочь протестировать UI и ошибки.`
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

    chatsDb = chatsDb.map((c) =>
      c.id === chatId
        ? {
            ...c,
            lastMessageText: replyText,
            lastMessageAt: reply.createdAt,
          }
        : c,
    );

    return { ...reply };
  },

  async createChat(title: string, description = ""): Promise<Chat> {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      throw new Error("Введите название чата");
    }

    await delay(250);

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
      text: `Чат «${trimmedTitle}» создан. Это стартовое сообщение для проверки интерфейса.`,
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
    await delay(120);
    const target = chatsDb.find((c) => c.id === chatId);
    if (!target) {
      throw new Error("Чат не найден");
    }

    const updated: Chat = { ...target, isFavorite: !target.isFavorite };
    chatsDb = chatsDb.map((c) => (c.id === chatId ? updated : c));
    return updated;
  },
};
