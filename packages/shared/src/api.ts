import type { Chat, Message } from "./chat.js";

export type ApiErrorCode = "VALIDATION_ERROR" | "NOT_FOUND" | "INTERNAL_ERROR";

export interface ApiErrorDetail {
    field: string;
    message: string;
}

export interface ApiError {
    code: ApiErrorCode | string;
    message: string;
    details?: ApiErrorDetail[];
}

export interface ApiErrorResponse {
    error: ApiError;
}

export interface HealthResponse {
    status: "ok";
    timestamp: string;
}

export interface PaginatedMessagesResponse {
    items: Message[];
    nextCursor: string | null;
    hasMore: boolean;
}

export interface ToggleFavoriteResponse {
    chat: Chat;
}
