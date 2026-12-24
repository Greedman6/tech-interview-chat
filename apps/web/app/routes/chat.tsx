import type { Route } from "./+types/chat";
import { ChatWindow } from "~/components/ChatWindow";

export function meta({ params }: Route.MetaArgs) {
  return [
    { title: `Чат: ${params.id ?? ""} — Прототип` },
    { name: "description", content: "Диалог в приложении «Чат»" },
  ];
}

export default function ChatRoute({ params }: Route.ComponentProps) {
  return <ChatWindow chatId={params.id} />;
}
