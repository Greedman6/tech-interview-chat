import type {
    ApiErrorResponse,
    BotReplyRequest,
    Chat,
    CreateChatRequest,
    Message,
    PaginatedMessagesResponse,
    SendMessageRequest,
    ToggleFavoriteResponse,
} from "~/types/chat";
import { mockChatApi } from "./mockChatApi";

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const UNAVAILABLE_STATUSES = new Set([502, 503, 504]);

let offlineMode = false;

class ServerUnavailableError extends Error {
    constructor(message = "Сервер недоступен") {
        super(message);
        this.name = "ServerUnavailableError";
    }
}

function buildUrl(path: string): string {
    return `${API_BASE_URL}${path}`;
}

async function parseErrorResponse(
    response: Response,
): Promise<{ message: string; isApiError: boolean }> {
    try {
        const body = (await response.json()) as Partial<ApiErrorResponse>;
        if (body?.error?.message) {
            return { message: body.error.message, isApiError: true };
        }
    } catch {
        // Non-JSON error body (for example, Vite proxy error when API is down).
    }
    return {
        message: `Ошибка запроса (${response.status})`,
        isApiError: false,
    };
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;
    try {
        response = await fetch(buildUrl(path), {
            ...init,
            headers: {
                ...(init?.body ? { "Content-Type": "application/json" } : {}),
                ...init?.headers,
            },
        });
    } catch {
        throw new ServerUnavailableError();
    }

    if (!response.ok) {
        const { message, isApiError } = await parseErrorResponse(response);
        if (
            UNAVAILABLE_STATUSES.has(response.status) ||
            (response.status === 500 && !isApiError)
        ) {
            throw new ServerUnavailableError(message);
        }
        throw new Error(message);
    }

    return (await response.json()) as T;
}

async function withFallback<T>(
    apiCall: () => Promise<T>,
    mockCall: () => Promise<T>,
): Promise<T> {
    if (offlineMode) {
        return mockCall();
    }

    try {
        return await apiCall();
    } catch (error) {
        if (error instanceof ServerUnavailableError) {
            offlineMode = true;
            return mockCall();
        }
        throw error;
    }
}

export const chatApi = {
    isOfflineMode(): boolean {
        return offlineMode;
    },

    resetOfflineMode(): void {
        offlineMode = false;
    },

    async getChats(): Promise<Chat[]> {
        return withFallback(
            () => requestJson<Chat[]>("/api/chats"),
            () => mockChatApi.getChats(),
        );
    },

    async getMessages(
        chatId: string,
        options?: { limit?: number; cursor?: string },
    ): Promise<Message[]> {
        return withFallback(
            async () => {
                const params = new URLSearchParams();
                if (options?.limit) params.set("limit", String(options.limit));
                if (options?.cursor) params.set("cursor", options.cursor);

                const query = params.toString();
                const suffix = query ? `?${query}` : "";
                const page = await requestJson<PaginatedMessagesResponse>(
                    `/api/chats/${encodeURIComponent(chatId)}/messages${suffix}`,
                );
                return page.items;
            },
            () => mockChatApi.getMessages(chatId),
        );
    },

    async sendMessage(chatId: string, text: string): Promise<Message> {
        const body: SendMessageRequest = { text: text.trim() };
        return withFallback(
            () =>
                requestJson<Message>(
                    `/api/chats/${encodeURIComponent(chatId)}/messages`,
                    {
                        method: "POST",
                        body: JSON.stringify(body),
                    },
                ),
            () => mockChatApi.sendMessage(chatId, text),
        );
    },

    async requestBotReply(chatId: string, userText: string): Promise<Message> {
        const body: BotReplyRequest = { userText: userText.trim() };
        return withFallback(
            () =>
                requestJson<Message>(
                    `/api/chats/${encodeURIComponent(chatId)}/bot-reply`,
                    {
                        method: "POST",
                        body: JSON.stringify(body),
                    },
                ),
            () => mockChatApi.requestBotReply(chatId, userText),
        );
    },

    async createChat(title: string, description = ""): Promise<Chat> {
        const body: CreateChatRequest = {
            title: title.trim(),
            description: description.trim() || undefined,
        };
        return withFallback(
            () =>
                requestJson<Chat>("/api/chats", {
                    method: "POST",
                    body: JSON.stringify(body),
                }),
            () => mockChatApi.createChat(title, description),
        );
    },

    async toggleFavorite(chatId: string): Promise<Chat> {
        return withFallback(
            async () => {
                const response = await requestJson<ToggleFavoriteResponse>(
                    `/api/chats/${encodeURIComponent(chatId)}/favorite`,
                    { method: "PATCH" },
                );
                return response.chat;
            },
            () => mockChatApi.toggleFavorite(chatId),
        );
    },

    async markRead(chatId: string): Promise<Chat> {
        return withFallback(
            () =>
                requestJson<Chat>(
                    `/api/chats/${encodeURIComponent(chatId)}/read`,
                    { method: "PATCH" },
                ),
            () => mockChatApi.markRead(chatId),
        );
    },
};
