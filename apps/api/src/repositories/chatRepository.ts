import type { Chat, Message } from "@tech-interview-chat/shared";

export interface ChatRepository {
    findAllChats(): Chat[];
    findChatById(id: string): Chat | undefined;
    createChat(chat: Chat, initialMessage?: Message): Chat;
    updateChat(chat: Chat): Chat;
    findMessagesByChatId(
        chatId: string,
        limit: number,
        cursor?: string,
    ): { items: Message[]; nextCursor: string | null; hasMore: boolean };
    addMessage(message: Message): Message;
}

const SEED_CHATS: Chat[] = [
    {
        id: "general",
        title: "Общий чат",
        description: "Командные объявления и быстрые вопросы",
        avatarText: "ОЧ",
        avatarColor: "bg-indigo-600",
        isFavorite: true,
        lastMessageText: "Бэкенд подключён и готов к работе.",
        lastMessageAt: "2026-12-27T10:00:00.000Z",
        unreadCount: 0,
    },
    {
        id: "bot-helper",
        title: "Бот-помощник",
        description: "Автоматические ответы и быстрые подсказки",
        avatarText: "БП",
        avatarColor: "bg-emerald-600",
        isFavorite: false,
        lastMessageText: "Привет! Напиши сообщение для проверки API.",
        lastMessageAt: "2026-12-27T09:30:00.000Z",
        unreadCount: 0,
    },
];

const SEED_MESSAGES: Record<string, Message[]> = {
    general: [
        {
            id: "seed-gen-1",
            chatId: "general",
            sender: "bot",
            authorName: "Система",
            text: "Бэкенд подключён и готов к работе.",
            createdAt: "2026-12-27T10:00:00.000Z",
            status: "sent",
        },
    ],
    "bot-helper": [
        {
            id: "seed-bot-1",
            chatId: "bot-helper",
            sender: "bot",
            authorName: "Бот",
            text: "Привет! Напиши сообщение для проверки API.",
            createdAt: "2026-12-27T09:30:00.000Z",
            status: "sent",
        },
    ],
};

export class InMemoryChatRepository implements ChatRepository {
    private chats: Chat[] = SEED_CHATS.map((chat) => ({ ...chat }));
    private messagesByChatId: Map<string, Message[]> = new Map(
        Object.entries(SEED_MESSAGES).map(([chatId, messages]) => [
            chatId,
            messages.map((message) => ({ ...message })),
        ]),
    );

    findAllChats(): Chat[] {
        return this.chats.map((chat) => ({ ...chat }));
    }

    findChatById(id: string): Chat | undefined {
        const chat = this.chats.find((item) => item.id === id);
        return chat ? { ...chat } : undefined;
    }

    createChat(chat: Chat, initialMessage?: Message): Chat {
        this.chats.unshift({ ...chat });
        this.messagesByChatId.set(
            chat.id,
            initialMessage ? [{ ...initialMessage }] : [],
        );
        return { ...chat };
    }

    updateChat(updated: Chat): Chat {
        this.chats = this.chats.map((chat) =>
            chat.id === updated.id ? { ...updated } : chat,
        );
        return { ...updated };
    }

    findMessagesByChatId(
        chatId: string,
        limit: number,
        cursor?: string,
    ): { items: Message[]; nextCursor: string | null; hasMore: boolean } {
        const all = this.messagesByChatId.get(chatId) ?? [];
        const endIndex = cursor
            ? all.findIndex((message) => message.id === cursor)
            : all.length;
        const safeEnd = endIndex === -1 ? all.length : endIndex;
        const startIndex = Math.max(0, safeEnd - limit);
        const items = all.slice(startIndex, safeEnd).map((m) => ({ ...m }));
        const hasMore = startIndex > 0;
        const nextCursor = hasMore && items.length > 0 ? items[0].id : null;

        return { items, nextCursor, hasMore };
    }

    addMessage(message: Message): Message {
        const existing = this.messagesByChatId.get(message.chatId) ?? [];
        this.messagesByChatId.set(message.chatId, [
            ...existing,
            { ...message },
        ]);
        return { ...message };
    }
}
