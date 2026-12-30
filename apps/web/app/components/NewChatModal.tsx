import { createChatSchema } from "@tech-interview-chat/shared";
import { Loader2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

interface NewChatModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (title: string, description: string) => Promise<boolean>;
}

interface FieldErrors {
    title?: string;
    description?: string;
}

export function NewChatModal({ isOpen, onClose, onSubmit }: NewChatModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [errors, setErrors] = useState<FieldErrors>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const parsed = createChatSchema.safeParse({ title, description });
        if (!parsed.success) {
            const nextErrors: FieldErrors = {};
            for (const issue of parsed.error.issues) {
                const field = issue.path[0];
                if (field === "title" && !nextErrors.title) {
                    nextErrors.title = issue.message;
                }
                if (field === "description" && !nextErrors.description) {
                    nextErrors.description = issue.message;
                }
            }
            setErrors(nextErrors);
            return;
        }

        setErrors({});
        setIsSubmitting(true);
        const ok = await onSubmit(
            parsed.data.title,
            parsed.data.description ?? "",
        );
        setIsSubmitting(false);

        if (ok) {
            setTitle("");
            setDescription("");
        }
    }

    function handleOpenChange(open: boolean) {
        if (!open) {
            setErrors({});
            onClose();
        }
    }

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Новый чат</DialogTitle>
                    <DialogDescription>
                        Укажите название и короткое описание для нового диалога.
                    </DialogDescription>
                </DialogHeader>

                <form id="new-chat-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="chat-title-input">Название</Label>
                        <Input
                            id="chat-title-input"
                            autoFocus
                            value={title}
                            onChange={(e) => {
                                setTitle(e.target.value);
                                if (errors.title) {
                                    setErrors((prev) => ({ ...prev, title: undefined }));
                                }
                            }}
                            aria-invalid={Boolean(errors.title)}
                            placeholder="Например, Команда QA"
                        />
                        {errors.title && (
                            <p role="alert" className="text-xs text-destructive">
                                {errors.title}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="chat-desc-input">Описание (необязательно)</Label>
                        <Input
                            id="chat-desc-input"
                            value={description}
                            onChange={(e) => {
                                setDescription(e.target.value);
                                if (errors.description) {
                                    setErrors((prev) => ({
                                        ...prev,
                                        description: undefined,
                                    }));
                                }
                            }}
                            aria-invalid={Boolean(errors.description)}
                            placeholder="Коротко о теме чата"
                        />
                        {errors.description && (
                            <p role="alert" className="text-xs text-destructive">
                                {errors.description}
                            </p>
                        )}
                    </div>
                </form>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        Отмена
                    </Button>
                    <Button type="submit" form="new-chat-form" disabled={isSubmitting}>
                        {isSubmitting && (
                            <Loader2 className="animate-spin" data-icon="inline-start" />
                        )}
                        <span>Создать</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
