import { AlertCircle, ArrowLeft, Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { Alert, AlertDescription, AlertTitle } from "~/components/ui/alert";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Button } from "~/components/ui/button";
import { ScrollArea } from "~/components/ui/scroll-area";
import { Skeleton } from "~/components/ui/skeleton";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "~/components/ui/tooltip";
import { useChatMessages } from "~/hooks/useChatMessages";
import { cn } from "~/lib/utils";
import { useChatStore } from "~/store/useChatStore";
import { EmptyState } from "./EmptyState";
import { MessageInput } from "./MessageInput";
import { MessageItem } from "./MessageItem";

interface ChatWindowProps {
    chatId: string;
}

export function ChatWindow({ chatId }: ChatWindowProps) {
    const chat = useChatStore((state) =>
        state.chats.find((item) => item.id === chatId),
    );
    const isLoadingChats = useChatStore((state) => state.isLoadingChats);
    const toggleFavorite = useChatStore((state) => state.toggleFavorite);

    const {
        messages,
        isLoading,
        isSending,
        isTyping,
        error,
        sendError,
        sendMessage,
        retryLoad,
        clearSendError,
    } = useChatMessages(chatId);

    const endRef = useRef<HTMLDivElement>(null);

    // biome-ignore lint/correctness/useExhaustiveDependencies: scroll down whenever chat or messages change.
    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages.length, isTyping, chatId]);

    if (!chat) {
        if (isLoadingChats) {
            return (
                <section
                    aria-label="Загрузка чата"
                    className="flex h-full min-w-0 flex-1 flex-col bg-muted/30"
                >
                    <header className="flex items-center gap-3 border-b bg-background px-4 py-3">
                        <Skeleton className="size-10 shrink-0 rounded-full" />
                        <div className="space-y-1.5">
                            <Skeleton className="h-4 w-36" />
                            <Skeleton className="h-3 w-52" />
                        </div>
                    </header>
                    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-4 py-5">
                        <Skeleton className="h-14 w-2/3 rounded-2xl" />
                        <Skeleton className="ml-auto h-12 w-1/2 rounded-2xl" />
                        <Skeleton className="h-16 w-3/5 rounded-2xl" />
                    </div>
                </section>
            );
        }

        return (
            <EmptyState
                title="Чат не найден"
                description="Возможно, он был удалён или указан неверный адрес."
                showBackLink
            />
        );
    }

    return (
        <section
            aria-label={`Чат: ${chat.title}`}
            className="flex h-full min-w-0 flex-1 flex-col bg-muted/30"
        >
            <header className="flex items-center justify-between gap-3 border-b bg-background px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                    <Button
                        variant="ghost"
                        size="icon"
                        asChild
                        className="md:hidden"
                    >
                        <Link to="/" aria-label="Вернуться к списку чатов">
                            <ArrowLeft />
                        </Link>
                    </Button>

                    <Avatar size="lg" className="shrink-0">
                        <AvatarFallback
                            className={cn(
                                "text-xs font-semibold text-white",
                                chat.avatarColor,
                            )}
                        >
                            {chat.avatarText}
                        </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold">{chat.title}</h2>
                        <p className="truncate text-xs text-muted-foreground">
                            {isTyping ? "печатает..." : chat.description}
                        </p>
                    </div>
                </div>

                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => void toggleFavorite(chat.id)}
                            aria-pressed={chat.isFavorite}
                            aria-label={
                                chat.isFavorite
                                    ? "Убрать из избранного"
                                    : "Добавить в избранное"
                            }
                        >
                            <Star
                                className={cn(
                                    chat.isFavorite
                                        ? "fill-amber-400 text-amber-400"
                                        : "text-muted-foreground",
                                )}
                            />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        {chat.isFavorite ? "Убрать из избранного" : "В избранное"}
                    </TooltipContent>
                </Tooltip>
            </header>

            <ScrollArea className="min-h-0 flex-1">
                <div
                    role="log"
                    aria-live="polite"
                    aria-label="История сообщений"
                    className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-5"
                >
                    {error ? (
                        <Alert variant="destructive" className="mx-auto max-w-md">
                            <AlertCircle />
                            <AlertTitle>{error}</AlertTitle>
                            <AlertDescription className="mt-1 space-y-2">
                                <p>Попробуйте загрузить историю сообщений ещё раз.</p>
                                <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => void retryLoad()}
                                >
                                    Повторить
                                </Button>
                            </AlertDescription>
                        </Alert>
                    ) : isLoading && messages.length === 0 ? (
                        <div
                            role="status"
                            className="space-y-3 py-4"
                            aria-label="Загрузка сообщений"
                        >
                            <div className="flex flex-col items-start gap-1.5">
                                <Skeleton className="h-14 w-2/3 rounded-2xl" />
                            </div>
                            <div className="flex flex-col items-end gap-1.5">
                                <Skeleton className="h-12 w-1/2 rounded-2xl" />
                            </div>
                            <div className="flex flex-col items-start gap-1.5">
                                <Skeleton className="h-16 w-3/5 rounded-2xl" />
                            </div>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className="py-12 text-center">
                            <p className="text-sm text-muted-foreground">
                                В этом чате пока нет сообщений. Напишите первым!
                            </p>
                        </div>
                    ) : (
                        messages.map((message) => (
                            <MessageItem key={message.id} message={message} />
                        ))
                    )}

                    {isTyping && (
                        <div className="flex items-start">
                            <div className="rounded-2xl rounded-bl-sm border bg-card px-4 py-3 text-muted-foreground shadow-xs">
                                <span className="inline-flex items-center gap-1">
                                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:-0.3s]" />
                                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70 [animation-delay:-0.15s]" />
                                    <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/70" />
                                </span>
                            </div>
                        </div>
                    )}

                    <div ref={endRef} />
                </div>
            </ScrollArea>

            <MessageInput
                isSending={isSending}
                serverError={sendError}
                onClearError={clearSendError}
                onSend={sendMessage}
            />
        </section>
    );
}
