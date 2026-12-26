import { Star } from "lucide-react";
import { Link } from "react-router";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Badge } from "~/components/ui/badge";
import { cn } from "~/lib/utils";
import type { Chat } from "~/types/chat";
import { formatTime } from "~/utils/formatTime";

interface ChatListItemProps {
    chat: Chat;
    isActive: boolean;
}

export function ChatListItem({ chat, isActive }: ChatListItemProps) {
    return (
        <Link
            to={`/chat/${chat.id}`}
            aria-current={isActive ? "page" : undefined}
            className={cn(
                "group flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-lg px-2.5 py-2 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent/60",
            )}
        >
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

            <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-1.5">
                        <span className="truncate text-sm font-medium">
                            {chat.title}
                        </span>
                        {chat.isFavorite && (
                            <Star
                                className="size-3.5 shrink-0 fill-amber-400 text-amber-400"
                                aria-hidden="true"
                            />
                        )}
                    </div>
                    <time
                        dateTime={chat.lastMessageAt}
                        suppressHydrationWarning
                        className="shrink-0 text-[11px] text-muted-foreground"
                    >
                        {formatTime(chat.lastMessageAt)}
                    </time>
                </div>

                <div className="mt-0.5 flex min-w-0 items-center justify-between gap-2">
                    <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                        {chat.lastMessageText}
                    </p>
                    {chat.unreadCount > 0 && !isActive && (
                        <Badge
                            className="h-5 min-w-5 shrink-0 px-1.5 text-[11px]"
                            aria-label={`Непрочитанных: ${chat.unreadCount}`}
                        >
                            {chat.unreadCount}
                        </Badge>
                    )}
                </div>
            </div>
        </Link>
    );
}
