import { useCallback, useEffect } from "react";
import { useChatStore } from "~/store/useChatStore";
import type { Message } from "~/types/chat";

const EMPTY_MESSAGES: Message[] = [];

export function useChatMessages(chatId: string) {
    const messages = useChatStore(
        (state) => state.messagesByChatId[chatId] ?? EMPTY_MESSAGES,
    );
    const isLoading = useChatStore(
        (state) => state.loadingMessagesByChatId[chatId] ?? false,
    );
    const isSending = useChatStore(
        (state) => state.sendingByChatId[chatId] ?? false,
    );
    const isTyping = useChatStore(
        (state) => state.typingByChatId[chatId] ?? false,
    );
    const error = useChatStore(
        (state) => state.messagesErrorByChatId[chatId] ?? null,
    );
    const sendError = useChatStore(
        (state) => state.sendErrorByChatId[chatId] ?? null,
    );

    const loadMessages = useChatStore((state) => state.loadMessages);
    const sendMessageAction = useChatStore((state) => state.sendMessage);
    const clearSendErrorAction = useChatStore((state) => state.clearSendError);

    useEffect(() => {
        void loadMessages(chatId);
    }, [chatId, loadMessages]);

    const sendMessage = useCallback(
        (text: string) => sendMessageAction(chatId, text),
        [chatId, sendMessageAction],
    );

    const retryLoad = useCallback(
        () => loadMessages(chatId),
        [chatId, loadMessages],
    );

    const clearSendError = useCallback(
        () => clearSendErrorAction(chatId),
        [chatId, clearSendErrorAction],
    );

    return {
        messages,
        isLoading,
        isSending,
        isTyping,
        error,
        sendError,
        sendMessage,
        retryLoad,
        clearSendError,
    };
}
