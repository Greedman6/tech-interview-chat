import { MessageSquare } from "lucide-react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";

interface EmptyStateProps {
  title?: string;
  description?: string;
  showBackLink?: boolean;
}

export function EmptyState({
  title = "Выберите чат",
  description = "Откройте любой диалог слева или создайте новый, чтобы начать переписку.",
  showBackLink = false,
}: EmptyStateProps) {
  return (
    <section className="flex h-full flex-1 flex-col items-center justify-center bg-muted/30 px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl border bg-background text-muted-foreground shadow-xs">
        <MessageSquare className="size-6" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-base font-semibold">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {showBackLink && (
        <Button asChild className="mt-5">
          <Link to="/">К списку чатов</Link>
        </Button>
      )}
    </section>
  );
}
