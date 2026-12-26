import { MessageSquare } from "lucide-react";
import { useEffect } from "react";
import { Outlet, useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Sidebar } from "~/components/Sidebar";
import { useChatStore } from "~/store/useChatStore";

export default function ChatLayout() {
    const { id } = useParams();
    const navigate = useNavigate();

    const loadChats = useChatStore((state) => state.loadChats);
    const setActiveChatId = useChatStore((state) => state.setActiveChatId);
    const incomingNotification = useChatStore(
        (state) => state.incomingNotification,
    );
    const dismissNotification = useChatStore(
        (state) => state.dismissNotification,
    );

    useEffect(() => {
        void loadChats();
    }, [loadChats]);

    useEffect(() => {
        setActiveChatId(id ?? null);
        return () => setActiveChatId(null);
    }, [id, setActiveChatId]);

    useEffect(() => {
        if (!incomingNotification) return;

        toast(incomingNotification.chatTitle, {
            id: incomingNotification.id,
            description: incomingNotification.text,
            icon: <MessageSquare className="size-4 text-primary" />,
            action: {
                label: "Открыть",
                onClick: () => navigate(`/chat/${incomingNotification.chatId}`),
            },
        });

        dismissNotification();
    }, [incomingNotification, dismissNotification, navigate]);

    const hasActiveChat = Boolean(id);

    return (
        <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
            <div
                className={`${
                    hasActiveChat ? "hidden md:flex" : "flex"
                } h-full w-full min-w-0 md:w-auto`}
            >
                <Sidebar />
            </div>

            <main
                className={`${
                    hasActiveChat ? "flex" : "hidden md:flex"
                } h-full min-w-0 flex-1`}
            >
                <Outlet />
            </main>
        </div>
    );
}
