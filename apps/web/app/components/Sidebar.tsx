import { AlertCircle, Plus, RefreshCw, Search, WifiOff } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Alert, AlertDescription } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { ScrollArea } from "~/components/ui/scroll-area";
import { Separator } from "~/components/ui/separator";
import { Skeleton } from "~/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { useChatStore } from "~/store/useChatStore";
import type { ChatFilter } from "~/types/chat";
import { ChatListItem } from "./ChatListItem";
import { NewChatModal } from "./NewChatModal";
import { ModeToggle } from "./ThemeToggler";

export function Sidebar() {
    const { id: activeChatId } = useParams();
    const navigate = useNavigate();

    const chats = useChatStore((state) => state.chats);
    const isLoadingChats = useChatStore((state) => state.isLoadingChats);
    const isOfflineMode = useChatStore((state) => state.isOfflineMode);
    const filter = useChatStore((state) => state.filter);
    const searchQuery = useChatStore((state) => state.searchQuery);
    const chatsError = useChatStore((state) => state.chatsError);
    const loadChats = useChatStore((state) => state.loadChats);
    const setFilter = useChatStore((state) => state.setFilter);
    const setSearchQuery = useChatStore((state) => state.setSearchQuery);
    const createChat = useChatStore((state) => state.createChat);

    const [isNewChatOpen, setIsNewChatOpen] = useState(false);

    const favoriteCount = useMemo(
        () => chats.filter((chat) => chat.isFavorite).length,
        [chats],
    );

    const filteredChats = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return chats.filter((chat) => {
            if (filter === "favorites" && !chat.isFavorite) return false;
            if (!query) return true;
            return (
                chat.title.toLowerCase().includes(query) ||
                chat.lastMessageText.toLowerCase().includes(query)
            );
        });
    }, [chats, filter, searchQuery]);

    async function handleCreateChat(title: string, description: string) {
        const created = await createChat(title, description);
        if (created) {
            setIsNewChatOpen(false);
            navigate(`/chat/${created.id}`);
            return true;
        }
        return false;
    }

    return (
        <aside
            aria-label="Список чатов"
            className="flex h-full w-full min-w-0 flex-col border-r bg-sidebar text-sidebar-foreground md:w-80 lg:w-[340px]"
        >
            <div className="flex items-center justify-between gap-2 px-4 pt-4 pb-3">
                <div>
                    <h1 className="text-base font-semibold tracking-tight">Чаты</h1>
                    <p className="text-xs text-muted-foreground">shadcn/ui прототип</p>
                </div>

                <div className="flex items-center gap-1.5">
                    <ModeToggle />
                    <Button
                        size="sm"
                        onClick={() => setIsNewChatOpen(true)}
                        aria-label="Создать новый чат"
                    >
                        <Plus data-icon="inline-start" />
                        <span>Новый</span>
                    </Button>
                </div>
            </div>

            <div className="space-y-2.5 px-3 pb-3">
                <div className="relative">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <Input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Поиск чатов..."
                        aria-label="Поиск по чатам"
                        className="bg-background pl-8"
                    />
                </div>

                <Tabs
                    value={filter}
                    onValueChange={(value) => setFilter(value as ChatFilter)}
                    className="w-full"
                >
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="all">
                            Все
                            <span className="ml-1 opacity-60">
                                {chats.length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="favorites">
                            Избранные
                            <span className="ml-1 opacity-60">
                                {favoriteCount}
                            </span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            <Separator />

            {isOfflineMode && (
                <div className="px-3 pt-2">
                    <Alert className="py-2">
                        <WifiOff />
                        <AlertDescription className="flex items-center justify-between gap-2 text-xs">
                            <span>Офлайн-режим (мок-данные)</span>
                            <Button
                                size="xs"
                                variant="outline"
                                onClick={() =>
                                    void loadChats({ retryServer: true })
                                }
                            >
                                <RefreshCw data-icon="inline-start" />
                                Повторить
                            </Button>
                        </AlertDescription>
                    </Alert>
                </div>
            )}

            {chatsError && (
                <div className="px-3 pt-2">
                    <Alert variant="destructive">
                        <AlertCircle />
                        <AlertDescription className="space-y-2">
                            <p>{chatsError}</p>
                            <Button
                                size="xs"
                                variant="destructive"
                                onClick={() => void loadChats()}
                            >
                                Повторить
                            </Button>
                        </AlertDescription>
                    </Alert>
                </div>
            )}

            <ScrollArea className="min-h-0 flex-1 overflow-hidden [&_[data-slot=scroll-area-viewport]>div]:block! [&_[data-slot=scroll-area-viewport]>div]:w-full!">
                <nav aria-label="Диалоги" className="w-full p-2">
                    {isLoadingChats && chats.length === 0 ? (
                        <div
                            role="status"
                            className="space-y-2 p-1"
                            aria-label="Загрузка чатов"
                        >
                            {["s1", "s2", "s3", "s4", "s5"].map((key) => (
                                <div
                                    key={key}
                                    className="flex items-center gap-3 rounded-lg px-2 py-2"
                                >
                                    <Skeleton className="size-10 shrink-0 rounded-full" />
                                    <div className="min-w-0 flex-1 space-y-1.5">
                                        <Skeleton className="h-3.5 w-1/2" />
                                        <Skeleton className="h-3 w-4/5" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredChats.length === 0 ? (
                        <div className="px-4 py-10 text-center">
                            <p className="text-sm font-medium">Ничего не найдено</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Попробуйте изменить поиск или переключить вкладку.
                            </p>
                        </div>
                    ) : (
                        <ul className="space-y-1">
                            {filteredChats.map((chat) => (
                                <li key={chat.id} className="min-w-0">
                                    <ChatListItem
                                        chat={chat}
                                        isActive={chat.id === activeChatId}
                                    />
                                </li>
                            ))}
                        </ul>
                    )}
                </nav>
            </ScrollArea>

            <NewChatModal
                isOpen={isNewChatOpen}
                onClose={() => setIsNewChatOpen(false)}
                onSubmit={handleCreateChat}
            />
        </aside>
    );
}
