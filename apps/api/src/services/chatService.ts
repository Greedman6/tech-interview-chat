import { randomUUID } from "node:crypto";
import type {
    Chat,
    CreateChatRequest,
    Message,
    PaginatedMessagesResponse,
    SendMessageRequest,
} from "@tech-interview-chat/shared";
import { AppError } from "../errors.js";
import type { ChatRepository } from "../repositories/chatRepository.js";

const AVATAR_COLORS = [
    "bg-indigo-600",
    "bg-emerald-600",
    "bg-amber-600",
    "bg-rose-600",
    "bg-sky-600",
    "bg-violet-600",
];

const BOT_REPLIES = [
    "Принято! Сообщение сохранено в SQLite на сервере.",
    "Хорошая идея — ответ сгенерирован backend-сервисом и сохранён в БД.",
    "Записал. Если обновишь страницу, вся переписка останется на месте.",
    "Понял! Попробуй создать новый чат через кнопку «Новый» в сайдбаре.",
];

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function getInitials(title: string): string {
    const words = title.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return "?";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
}

export class ChatService {
    constructor(private readonly repository: ChatRepository) {}

    listChats(): Chat[] {
        return this.repository.findAllChats();
    }

    createChat(payload: CreateChatRequest): Chat {
        const title = payload.title?.trim() ?? "";
        if (!title) {
            throw new AppError(
                400,
                "VALIDATION_ERROR",
                "Название чата не может быть пустым",
            );
        }

        const now = new Date().toISOString();
        const id = randomUUID();
        const description = payload.description?.trim() || "Новый диалог";
        const chatsCount = this.repository.findAllChats().length;

        const chat: Chat = {
            id,
            title,
            description,
            avatarText: getInitials(title),
            avatarColor: AVATAR_COLORS[chatsCount % AVATAR_COLORS.length],
            isFavorite: false,
            lastMessageText: "Чат создан. Напишите первое сообщение!",
            lastMessageAt: now,
            unreadCount: 0,
        };

        const welcomeMessage: Message = {
            id: randomUUID(),
            chatId: id,
            sender: "bot",
            authorName: "Система",
            text: `Чат «${title}» создан.`,
            createdAt: now,
            status: "sent",
        };

        return this.repository.createChat(chat, welcomeMessage);
    }

    getMessages(
        chatId: string,
        limit = 50,
        cursor?: string,
    ): PaginatedMessagesResponse {
        const chat = this.repository.findChatById(chatId);
        if (!chat) {
            throw new AppError(404, "NOT_FOUND", "Чат не найден");
        }

        const safeLimit = Math.min(Math.max(1, limit), 100);
        return this.repository.findMessagesByChatId(chatId, safeLimit, cursor);
    }

    sendMessage(chatId: string, payload: SendMessageRequest): Message {
        const text = payload.text?.trim() ?? "";
        if (!text) {
            throw new AppError(
                400,
                "VALIDATION_ERROR",
                "Сообщение не может быть пустым",
            );
        }

        const chat = this.repository.findChatById(chatId);
        if (!chat) {
            throw new AppError(404, "NOT_FOUND", "Чат не найден");
        }

        const message: Message = {
            id: randomUUID(),
            chatId,
            sender: "user",
            authorName: "Вы",
            text,
            createdAt: new Date().toISOString(),
            status: "sent",
        };

        const saved = this.repository.addMessage(message);
        this.repository.updateChat({
            ...chat,
            lastMessageText: saved.text,
            lastMessageAt: saved.createdAt,
            unreadCount: 0,
        });

        return saved;
    }

    toggleFavorite(chatId: string): Chat {
        const chat = this.repository.findChatById(chatId);
        if (!chat) {
            throw new AppError(404, "NOT_FOUND", "Чат не найден");
        }

        return this.repository.updateChat({
            ...chat,
            isFavorite: !chat.isFavorite,
        });
    }

    markChatRead(chatId: string): Chat {
        const chat = this.repository.findChatById(chatId);
        if (!chat) {
            throw new AppError(404, "NOT_FOUND", "Чат не найден");
        }

        if (chat.unreadCount === 0) {
            return chat;
        }

        return this.repository.updateChat({
            ...chat,
            unreadCount: 0,
        });
    }

    async generateBotReply(chatId: string, userText: string): Promise<Message> {
        const chat = this.repository.findChatById(chatId);
        if (!chat) {
            throw new AppError(404, "NOT_FOUND", "Чат не найден");
        }

        await delay(900);

        const latestChat = this.repository.findChatById(chatId);
        if (!latestChat) {
            throw new AppError(404, "NOT_FOUND", "Чат не найден");
        }

        const trimmed = userText.trim();
        const replyText =
            chatId === "bot-helper"
                ? `Эхо-ответ с сервера: «${trimmed}». Сообщение сохранено в SQLite.`
                : BOT_REPLIES[Math.floor(Math.random() * BOT_REPLIES.length)];

        const reply: Message = {
            id: randomUUID(),
            chatId,
            sender: "bot",
            authorName: chatId === "bot-helper" ? "Бот" : latestChat.title,
            text: replyText,
            createdAt: new Date().toISOString(),
            status: "sent",
        };

        const saved = this.repository.addMessage(reply);
        this.repository.updateChat({
            ...latestChat,
            lastMessageText: saved.text,
            lastMessageAt: saved.createdAt,
            unreadCount: latestChat.unreadCount + 1,
        });

        return saved;
    }
}
