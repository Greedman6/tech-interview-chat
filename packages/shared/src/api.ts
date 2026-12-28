import type { Chat, Message } from "./chat.js";

export type ApiErrorCode =
    | "VALIDATION_ERROR"
    | "NOT_FOUND"
    | "INTERNAL_ERROR";

export interface ApiError {
    code: ApiErrorCode | string;
    message: string;
}

export interface ApiErrorResponse {
    error: ApiError;
}

export interface HealthResponse {
    status: "ok";
    timestamp: string;
}

export interface CreateChatRequest {
    title: string;
    description?: string;
}

export interface SendMessageRequest {
    text: string;
}

export interface BotReplyRequest {
    userText: string;
}

export interface GetMessagesQuery {
    limit?: number;
    cursor?: string;
}

export interface PaginatedMessagesResponse {
    items: Message[];
    nextCursor: string | null;
    hasMore: boolean;
}

export interface ToggleFavoriteResponse {
    chat: Chat;
}
