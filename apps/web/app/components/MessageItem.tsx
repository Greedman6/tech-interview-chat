import { AlertCircle } from "lucide-react";
import { cn } from "~/lib/utils";
import type { Message } from "~/types/chat";
import { formatTime } from "~/utils/formatTime";

interface MessageItemProps {
  message: Message;
}

export function MessageItem({ message }: MessageItemProps) {
  const isUser = message.sender === "user";

  return (
    <div className={cn("flex flex-col", isUser ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-3.5 py-2.5 shadow-xs sm:max-w-[72%]",
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm border bg-card text-card-foreground",
          message.status === "sending" && "opacity-75",
          message.status === "error" &&
            "border-destructive bg-destructive text-destructive-foreground",
        )}
      >
        {!isUser && (
          <p className="mb-1 text-[11px] font-semibold text-muted-foreground">
            {message.authorName}
          </p>
        )}

        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          {message.text}
        </p>

        <div
          className={cn(
            "mt-1 flex items-center justify-end gap-1.5 text-[11px]",
            isUser
              ? "text-primary-foreground/75"
              : "text-muted-foreground",
          )}
        >
          {message.status === "sending" && <span>Отправка...</span>}
          {message.status === "error" && (
            <span className="inline-flex items-center gap-1">
              <AlertCircle className="size-3" aria-hidden="true" />
              Ошибка
            </span>
          )}
          <time dateTime={message.createdAt} suppressHydrationWarning>
            {formatTime(message.createdAt)}
          </time>
        </div>
      </div>
    </div>
  );
}
