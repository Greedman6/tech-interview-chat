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

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

function buildUrl(path: string): string {
    return `${API_BASE_URL}${path}`;
}

async function parseErrorMessage(response: Response): Promise<string> {
    try {
        const body = (await response.json()) as Partial<ApiErrorResponse>;
        if (body?.error?.message) {
            return body.error.message;
        }
    } catch {
        // Ignore non-JSON error bodies.
    }
    return `Ошибка запроса (${response.status})`;
}

async function requestJson<T>(
    path: string,
    init?: RequestInit,
): Promise<T> {
    const response = await fetch(buildUrl(path), {
        ...init,
        headers: {
            ...(init?.body ? { "Content-Type": "application/json" } : {}),
            ...init?.headers,
        },
    });

    if (!response.ok) {
        const message = await parseErrorMessage(response);
        throw new Error(message);
    }

    return (await response.json()) as T;
}

export const chatApi = {
    async getChats(): Promise<Chat[]> {
        return requestJson<Chat[]>("/api/chats");
    },

    async getMessages(
        chatId: string,
        options?: { limit?: number; cursor?: string },
    ): Promise<Message[]> {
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

    async sendMessage(chatId: string, text: string): Promise<Message> {
        const body: SendMessageRequest = { text: text.trim() };
        return requestJson<Message>(
            `/api/chats/${encodeURIComponent(chatId)}/messages`,
            {
                method: "POST",
                body: JSON.stringify(body),
            },
        );
    },

    async requestBotReply(chatId: string, userText: string): Promise<Message> {
        const body: BotReplyRequest = { userText: userText.trim() };
        return requestJson<Message>(
            `/api/chats/${encodeURIComponent(chatId)}/bot-reply`,
            {
                method: "POST",
                body: JSON.stringify(body),
            },
        );
    },

    async createChat(title: string, description = ""): Promise<Chat> {
        const body: CreateChatRequest = {
            title: title.trim(),
            description: description.trim() || undefined,
        };
        return requestJson<Chat>("/api/chats", {
            method: "POST",
            body: JSON.stringify(body),
        });
    },

    async toggleFavorite(chatId: string): Promise<Chat> {
        const response = await requestJson<ToggleFavoriteResponse>(
            `/api/chats/${encodeURIComponent(chatId)}/favorite`,
            { method: "PATCH" },
        );
        return response.chat;
    },

    async markRead(chatId: string): Promise<Chat> {
        return requestJson<Chat>(
            `/api/chats/${encodeURIComponent(chatId)}/read`,
            { method: "PATCH" },
        );
    },
};
