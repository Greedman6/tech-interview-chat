import { sendMessageSchema } from "@tech-interview-chat/shared";
import { AlertCircle, Loader2, Send } from "lucide-react";
import { type FormEvent, type KeyboardEvent, useState } from "react";
import { Alert, AlertDescription } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";

interface MessageInputProps {
    isSending: boolean;
    serverError: string | null;
    onClearError: () => void;
    onSend: (text: string) => Promise<boolean>;
}

export function MessageInput({
    isSending,
    serverError,
    onClearError,
    onSend,
}: MessageInputProps) {
    const [text, setText] = useState("");
    const [validationError, setValidationError] = useState<string | null>(null);

    const displayError = validationError ?? serverError;

    async function submitMessage() {
        const parsed = sendMessageSchema.safeParse({ text });
        if (!parsed.success) {
            setValidationError(
                parsed.error.issues[0]?.message ??
                    "Введите текст сообщения перед отправкой",
            );
            return;
        }

        setValidationError(null);
        const ok = await onSend(parsed.data.text);
        if (ok) {
            setText("");
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void submitMessage();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            void submitMessage();
        }
    }

    return (
        <div className="border-t bg-background px-4 py-3">
            {displayError && (
                <Alert variant="destructive" className="mb-2.5 py-2">
                    <AlertCircle />
                    <AlertDescription>{displayError}</AlertDescription>
                </Alert>
            )}

            <form onSubmit={handleSubmit} className="flex items-end gap-2">
                <label className="sr-only" htmlFor="message-input">
                    Текст сообщения
                </label>
                <Textarea
                    id="message-input"
                    rows={1}
                    value={text}
                    onChange={(e) => {
                        setText(e.target.value);
                        if (validationError) setValidationError(null);
                        if (serverError) onClearError();
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Введите сообщение... (Enter — отправить)"
                    aria-invalid={Boolean(displayError)}
                    className="max-h-32 min-h-9 flex-1 resize-none"
                />

                <Button
                    type="submit"
                    size="lg"
                    disabled={isSending}
                    aria-label="Отправить сообщение"
                >
                    {isSending ? (
                        <Loader2 className="animate-spin" data-icon="inline-start" />
                    ) : (
                        <Send data-icon="inline-start" />
                    )}
                    <span className="hidden sm:inline">Отправить</span>
                </Button>
            </form>
        </div>
    );
}
