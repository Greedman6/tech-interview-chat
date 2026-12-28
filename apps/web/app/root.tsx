import {
    isRouteErrorResponse,
    Links,
    Meta,
    Outlet,
    Scripts,
    ScrollRestoration,
} from "react-router";

import { Toaster } from "~/components/ui/sonner";
import { TooltipProvider } from "~/components/ui/tooltip";
import type { Route } from "./+types/root";
import "./app.css";
import {
    DEFAULT_THEME,
    getThemeInitScript,
    THEME_STORAGE_KEY,
    ThemeProvider,
} from "./components/ThemeProvider";

export const links: Route.LinksFunction = () => [];

const themeInitScript = getThemeInitScript(THEME_STORAGE_KEY, DEFAULT_THEME);

export function Layout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="ru" suppressHydrationWarning>
            <head>
                <meta charSet="utf-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1" />
                {/* biome-ignore lint/security/noDangerouslySetInnerHtml: escapes constants via JSON.stringify to prevent theme flash */}
                <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
                <Meta />
                <Links />
            </head>
            <body>
                <TooltipProvider>{children}</TooltipProvider>
                <ScrollRestoration />
                <Scripts />
            </body>
        </html>
    );
}

export default function App() {
    return (
        <ThemeProvider
            defaultTheme={DEFAULT_THEME}
            storageKey={THEME_STORAGE_KEY}
        >
            <Outlet />
            <Toaster position="bottom-right" />
        </ThemeProvider>
    );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
    let message = "Ошибка";
    let details = "Произошла непредвиденная ошибка.";
    let stack: string | undefined;

    if (isRouteErrorResponse(error)) {
        message = error.status === 404 ? "404" : "Ошибка";
        details =
            error.status === 404
                ? "Запрашиваемая страница не найдена."
                : error.statusText || details;
    } else if (import.meta.env.DEV && error && error instanceof Error) {
        details = error.message;
        stack = error.stack;
    }

    return (
        <main className="container mx-auto p-4 pt-16">
            <h1 className="text-2xl font-semibold">{message}</h1>
            <p className="mt-2 text-muted-foreground">{details}</p>
            {stack && (
                <pre className="mt-4 w-full overflow-x-auto rounded-lg border bg-muted p-4 text-xs">
                    <code>{stack}</code>
                </pre>
            )}
        </main>
    );
}
