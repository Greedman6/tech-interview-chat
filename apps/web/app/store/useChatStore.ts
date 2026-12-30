import { create } from "zustand";
import { chatApi } from "~/services/chatApi";
import type {
    Chat,
    ChatFilter,
    IncomingMessageNotification,
    Message,
} from "~/types/chat";

interface ChatState {
    chats: Chat[];
    messagesByChatId: Record<string, Message[]>;
    activeChatId: string | null;
    incomingNotification: IncomingMessageNotification | null;
    filter: ChatFilter;
    searchQuery: string;
    isLoadingChats: boolean;
    isOfflineMode: boolean;
    loadingMessagesByChatId: Record<string, boolean>;
    sendingByChatId: Record<string, boolean>;
    typingByChatId: Record<string, boolean>;
    chatsError: string | null;
    messagesErrorByChatId: Record<string, string | null>;
    sendErrorByChatId: Record<string, string | null>;

    setActiveChatId: (chatId: string | null) => void;
    dismissNotification: () => void;
    setFilter: (filter: ChatFilter) => void;
    setSearchQuery: (query: string) => void;
    clearSendError: (chatId: string) => void;
    markChatRead: (chatId: string) => void;
    receiveMessage: (message: Message) => void;

    loadChats: (options?: { retryServer?: boolean }) => Promise<void>;
    loadMessages: (chatId: string) => Promise<void>;
    sendMessage: (chatId: string, text: string) => Promise<boolean>;
    createChat: (title: string, description?: string) => Promise<Chat | null>;
    toggleFavorite: (chatId: string) => Promise<void>;
}

function getErrorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
}

export const useChatStore = create<ChatState>((set, get) => ({
    chats: [],
    messagesByChatId: {},
    activeChatId: null,
    incomingNotification: null,
    filter: "all",
    searchQuery: "",
    isLoadingChats: true,
    isOfflineMode: false,
    loadingMessagesByChatId: {},
    sendingByChatId: {},
    typingByChatId: {},
    chatsError: null,
    messagesErrorByChatId: {},
    sendErrorByChatId: {},

    setActiveChatId: (chatId) => {
        const shouldMarkRead =
            chatId !== null &&
            (get().chats.find((chat) => chat.id === chatId)?.unreadCount ?? 0) >
                0;

        set((state) => ({
            activeChatId: chatId,
            chats: chatId
                ? state.chats.map((chat) =>
                    chat.id === chatId && chat.unreadCount > 0
                        ? { ...chat, unreadCount: 0 }
                        : chat,
                )
                : state.chats,
        }));

        if (shouldMarkRead && chatId) {
            void chatApi
                .markRead(chatId)
                .then(() => {
                    set({ isOfflineMode: chatApi.isOfflineMode() });
                })
                .catch(() => {
                    // Keep optimistic UI state; next reload will resync.
                });
        }
    },

    dismissNotification: () => set({ incomingNotification: null }),

    setFilter: (filter) => set({ filter }),

    setSearchQuery: (searchQuery) => set({ searchQuery }),

    clearSendError: (chatId) =>
        set((state) => ({
            sendErrorByChatId: { ...state.sendErrorByChatId, [chatId]: null },
        })),

    markChatRead: (chatId) => {
        const hasUnread =
            (get().chats.find((chat) => chat.id === chatId)?.unreadCount ?? 0) >
            0;

        if (!hasUnread) return;

        set((state) => ({
            chats: state.chats.map((chat) =>
                chat.id === chatId ? { ...chat, unreadCount: 0 } : chat,
            ),
        }));

        void chatApi
            .markRead(chatId)
            .then(() => {
                set({ isOfflineMode: chatApi.isOfflineMode() });
            })
            .catch(() => {
                // Keep optimistic UI state; next reload will resync.
            });
    },

    receiveMessage: (message) => {
        const isChatActive = get().activeChatId === message.chatId;

        set((state) => {
            const shouldNotify = !isChatActive && message.sender !== "user";
            const targetChat = state.chats.find(
                (chat) => chat.id === message.chatId,
            );

            return {
                messagesByChatId: {
                    ...state.messagesByChatId,
                    [message.chatId]: [
                        ...(state.messagesByChatId[message.chatId] ?? []),
                        message,
                    ],
                },
                chats: state.chats.map((chat) =>
                    chat.id === message.chatId
                        ? {
                            ...chat,
                            lastMessageText: message.text,
                            lastMessageAt: message.createdAt,
                            unreadCount: shouldNotify
                                ? chat.unreadCount + 1
                                : 0,
                        }
                        : chat,
                ),
                typingByChatId: {
                    ...state.typingByChatId,
                    [message.chatId]: false,
                },
                incomingNotification:
                    shouldNotify && targetChat
                        ? {
                            id: message.id,
                            chatId: message.chatId,
                            chatTitle: targetChat.title,
                            authorName: message.authorName,
                            text: message.text,
                            createdAt: message.createdAt,
                        }
                        : state.incomingNotification,
            };
        });

        // If the chat is currently open, persist read state immediately.
        if (isChatActive && message.sender !== "user") {
            void chatApi.markRead(message.chatId).catch(() => {
                // Non-fatal sync error.
            });
        }
    },

    loadChats: async (options) => {
        if (options?.retryServer) {
            chatApi.resetOfflineMode();
        }

        set({ isLoadingChats: true, chatsError: null });
        try {
            const chats = await chatApi.getChats();
            const activeId = get().activeChatId;
            set({
                chats: activeId
                    ? chats.map((chat) =>
                        chat.id === activeId
                            ? { ...chat, unreadCount: 0 }
                            : chat,
                    )
                    : chats,
                isLoadingChats: false,
                isOfflineMode: chatApi.isOfflineMode(),
            });

            // When reconnecting from offline mode, refresh open chat messages too.
            if (options?.retryServer && activeId && !chatApi.isOfflineMode()) {
                void get().loadMessages(activeId);
            }
        } catch (error) {
            set({
                isLoadingChats: false,
                isOfflineMode: chatApi.isOfflineMode(),
                chatsError: getErrorMessage(
                    error,
                    "Не удалось загрузить список чатов",
                ),
            });
        }
    },

    loadMessages: async (chatId) => {
        set((state) => ({
            loadingMessagesByChatId: {
                ...state.loadingMessagesByChatId,
                [chatId]: true,
            },
            messagesErrorByChatId: {
                ...state.messagesErrorByChatId,
                [chatId]: null,
            },
        }));

        try {
            const messages = await chatApi.getMessages(chatId);
            set((state) => ({
                messagesByChatId: {
                    ...state.messagesByChatId,
                    [chatId]: messages,
                },
                loadingMessagesByChatId: {
                    ...state.loadingMessagesByChatId,
                    [chatId]: false,
                },
                isOfflineMode: chatApi.isOfflineMode(),
            }));
            get().markChatRead(chatId);
        } catch (error) {
            set((state) => ({
                loadingMessagesByChatId: {
                    ...state.loadingMessagesByChatId,
                    [chatId]: false,
                },
                isOfflineMode: chatApi.isOfflineMode(),
                messagesErrorByChatId: {
                    ...state.messagesErrorByChatId,
                    [chatId]: getErrorMessage(
                        error,
                        "Не удалось загрузить сообщения",
                    ),
                },
            }));
        }
    },

    sendMessage: async (chatId, text) => {
        const trimmed = text.trim();
        if (!trimmed) {
            set((state) => ({
                sendErrorByChatId: {
                    ...state.sendErrorByChatId,
                    [chatId]: "Введите текст сообщения",
                },
            }));
            return false;
        }

        const tempId = `temp-${Date.now()}`;
        const optimisticMessage: Message = {
            id: tempId,
            chatId,
            sender: "user",
            authorName: "Вы",
            text: trimmed,
            createdAt: new Date().toISOString(),
            status: "sending",
        };

        set((state) => ({
            messagesByChatId: {
                ...state.messagesByChatId,
                [chatId]: [
                    ...(state.messagesByChatId[chatId] ?? []),
                    optimisticMessage,
                ],
            },
            sendingByChatId: { ...state.sendingByChatId, [chatId]: true },
            sendErrorByChatId: { ...state.sendErrorByChatId, [chatId]: null },
        }));

        try {
            const saved = await chatApi.sendMessage(chatId, trimmed);
            set((state) => ({
                messagesByChatId: {
                    ...state.messagesByChatId,
                    [chatId]: (state.messagesByChatId[chatId] ?? []).map(
                        (msg) => (msg.id === tempId ? saved : msg),
                    ),
                },
                chats: state.chats.map((chat) =>
                    chat.id === chatId
                        ? {
                            ...chat,
                            lastMessageText: saved.text,
                            lastMessageAt: saved.createdAt,
                            unreadCount: 0,
                        }
                        : chat,
                ),
                sendingByChatId: { ...state.sendingByChatId, [chatId]: false },
                typingByChatId: { ...state.typingByChatId, [chatId]: true },
                isOfflineMode: chatApi.isOfflineMode(),
            }));

            // Request bot reply (falls back to mock reply if server is unreachable).
            chatApi
                .requestBotReply(chatId, trimmed)
                .then((reply) => {
                    set({ isOfflineMode: chatApi.isOfflineMode() });
                    get().receiveMessage(reply);
                })
                .catch(() => {
                    set((state) => ({
                        typingByChatId: {
                            ...state.typingByChatId,
                            [chatId]: false,
                        },
                        isOfflineMode: chatApi.isOfflineMode(),
                    }));
                });

            return true;
        } catch (error) {
            set((state) => ({
                messagesByChatId: {
                    ...state.messagesByChatId,
                    [chatId]: (state.messagesByChatId[chatId] ?? []).map(
                        (msg) =>
                            msg.id === tempId
                                ? { ...msg, status: "error" }
                                : msg,
                    ),
                },
                sendingByChatId: { ...state.sendingByChatId, [chatId]: false },
                isOfflineMode: chatApi.isOfflineMode(),
                sendErrorByChatId: {
                    ...state.sendErrorByChatId,
                    [chatId]: getErrorMessage(
                        error,
                        "Не удалось отправить сообщение",
                    ),
                },
            }));
            return false;
        }
    },

    createChat: async (title, description) => {
        set({ chatsError: null });
        try {
            const newChat = await chatApi.createChat(title, description);
            const initialMessages = await chatApi.getMessages(newChat.id);
            set((state) => ({
                chats: [newChat, ...state.chats],
                messagesByChatId: {
                    ...state.messagesByChatId,
                    [newChat.id]: initialMessages,
                },
                isOfflineMode: chatApi.isOfflineMode(),
            }));
            return newChat;
        } catch (error) {
            set({
                isOfflineMode: chatApi.isOfflineMode(),
                chatsError: getErrorMessage(
                    error,
                    "Не удалось создать чат",
                ),
            });
            return null;
        }
    },

    toggleFavorite: async (chatId) => {
        try {
            const updated = await chatApi.toggleFavorite(chatId);
            set((state) => ({
                chats: state.chats.map((chat) =>
                    chat.id === chatId ? updated : chat,
                ),
                isOfflineMode: chatApi.isOfflineMode(),
            }));
        } catch (error) {
            set({
                isOfflineMode: chatApi.isOfflineMode(),
                chatsError: getErrorMessage(
                    error,
                    "Не удалось обновить избранное",
                ),
            });
        }
    },
}));
