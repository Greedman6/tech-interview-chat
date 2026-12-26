export type MessageSender = "user" | "bot";

export type MessageStatus = "sent" | "sending" | "error";

export interface Message {
    id: string;
    chatId: string;
    sender: MessageSender;
    authorName: string;
    text: string;
    createdAt: string;
    status?: MessageStatus;
}

export interface Chat {
    id: string;
    title: string;
    description: string;
    avatarText: string;
    avatarColor: string;
    isFavorite: boolean;
    lastMessageText: string;
    lastMessageAt: string;
    unreadCount: number;
}

export interface IncomingMessageNotification {
    id: string;
    chatId: string;
    chatTitle: string;
    authorName: string;
    text: string;
    createdAt: string;
}

export type ChatFilter = "all" | "favorites";

export interface ApiError {
    code: string;
    message: string;
}
