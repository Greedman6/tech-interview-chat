import type { Route } from "./+types/home";
import { EmptyState } from "~/components/EmptyState";

export function meta(_args: Route.MetaArgs) {
    return [
        { title: "Чат — Прототип" },
        { name: "description", content: "Прототип SPA-приложения «Чат»" },
    ];
}

export default function Home() {
    return <EmptyState />;
}
