import { useEffect } from "react";
import { Outlet, useParams } from "react-router";
import { Sidebar } from "~/components/Sidebar";
import { useChatStore } from "~/store/useChatStore";

export default function ChatLayout() {
  const { id } = useParams();
  const loadChats = useChatStore((state) => state.loadChats);

  useEffect(() => {
    void loadChats();
  }, [loadChats]);

  const hasActiveChat = Boolean(id);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <div
        className={`${
          hasActiveChat ? "hidden md:flex" : "flex"
        } h-full w-full md:w-auto`}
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
