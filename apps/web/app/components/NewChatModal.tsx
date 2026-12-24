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

export function NewChatModal({ isOpen, onClose, onSubmit }: NewChatModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Укажите название чата");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    const ok = await onSubmit(trimmed, description);
    setIsSubmitting(false);

    if (ok) {
      setTitle("");
      setDescription("");
    }
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      setError(null);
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
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              placeholder="Например, Команда QA"
            />
            {error && (
              <p role="alert" className="text-xs text-destructive">
                {error}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="chat-desc-input">Описание (необязательно)</Label>
            <Input
              id="chat-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Коротко о теме чата"
            />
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
