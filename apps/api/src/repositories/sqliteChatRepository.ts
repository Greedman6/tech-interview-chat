import type { DatabaseSync } from "node:sqlite";
import type {
    Chat,
    Message,
    MessageSender,
    MessageStatus,
} from "@tech-interview-chat/shared";
import type { ChatRepository } from "./chatRepository.js";

interface ChatRow {
    id: string;
    title: string;
    description: string;
    avatar_text: string;
    avatar_color: string;
    is_favorite: number;
    last_message_text: string;
    last_message_at: string;
    unread_count: number;
}

interface MessageRow {
    seq: number;
    id: string;
    chat_id: string;
    sender: MessageSender;
    author_name: string;
    text: string;
    created_at: string;
    status: MessageStatus;
}

function mapChatRow(row: ChatRow): Chat {
    return {
        id: row.id,
        title: row.title,
        description: row.description,
        avatarText: row.avatar_text,
        avatarColor: row.avatar_color,
        isFavorite: row.is_favorite === 1,
        lastMessageText: row.last_message_text,
        lastMessageAt: row.last_message_at,
        unreadCount: row.unread_count,
    };
}

function mapMessageRow(row: MessageRow): Message {
    return {
        id: row.id,
        chatId: row.chat_id,
        sender: row.sender,
        authorName: row.author_name,
        text: row.text,
        createdAt: row.created_at,
        status: row.status,
    };
}

export class SqliteChatRepository implements ChatRepository {
    constructor(private readonly db: DatabaseSync) {}

    findAllChats(): Chat[] {
        const rows = this.db
            .prepare(
                "SELECT * FROM chats ORDER BY last_message_at DESC, rowid DESC",
            )
            .all() as unknown as ChatRow[];

        return rows.map(mapChatRow);
    }

    findChatById(id: string): Chat | undefined {
        const row = this.db
            .prepare("SELECT * FROM chats WHERE id = ?")
            .get(id) as unknown as ChatRow | undefined;

        return row ? mapChatRow(row) : undefined;
    }

    createChat(chat: Chat, initialMessage?: Message): Chat {
        this.db.exec("BEGIN");
        try {
            this.db
                .prepare(`
                    INSERT INTO chats (
                        id, title, description, avatar_text, avatar_color,
                        is_favorite, last_message_text, last_message_at, unread_count
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                `)
                .run(
                    chat.id,
                    chat.title,
                    chat.description,
                    chat.avatarText,
                    chat.avatarColor,
                    chat.isFavorite ? 1 : 0,
                    chat.lastMessageText,
                    chat.lastMessageAt,
                    chat.unreadCount,
                );

            if (initialMessage) {
                this.db
                    .prepare(`
                        INSERT INTO messages (
                            id, chat_id, sender, author_name, text, created_at, status
                        ) VALUES (?, ?, ?, ?, ?, ?, ?)
                    `)
                    .run(
                        initialMessage.id,
                        initialMessage.chatId,
                        initialMessage.sender,
                        initialMessage.authorName,
                        initialMessage.text,
                        initialMessage.createdAt,
                        initialMessage.status ?? "sent",
                    );
            }

            this.db.exec("COMMIT");
            return { ...chat };
        } catch (error) {
            this.db.exec("ROLLBACK");
            throw error;
        }
    }

    updateChat(updated: Chat): Chat {
        this.db
            .prepare(`
                UPDATE chats
                SET title = ?,
                    description = ?,
                    avatar_text = ?,
                    avatar_color = ?,
                    is_favorite = ?,
                    last_message_text = ?,
                    last_message_at = ?,
                    unread_count = ?
                WHERE id = ?
            `)
            .run(
                updated.title,
                updated.description,
                updated.avatarText,
                updated.avatarColor,
                updated.isFavorite ? 1 : 0,
                updated.lastMessageText,
                updated.lastMessageAt,
                updated.unreadCount,
                updated.id,
            );

        return { ...updated };
    }

    findMessagesByChatId(
        chatId: string,
        limit: number,
        cursor?: string,
    ): { items: Message[]; nextCursor: string | null; hasMore: boolean } {
        let rows: MessageRow[];

        if (cursor) {
            const cursorRow = this.db
                .prepare("SELECT seq FROM messages WHERE id = ? AND chat_id = ?")
                .get(cursor, chatId) as { seq: number } | undefined;

            if (cursorRow) {
                rows = this.db
                    .prepare(`
                        SELECT * FROM messages
                        WHERE chat_id = ? AND seq < ?
                        ORDER BY seq DESC
                        LIMIT ?
                    `)
                    .all(chatId, cursorRow.seq, limit + 1) as unknown as MessageRow[];
            } else {
                rows = this.db
                    .prepare(`
                        SELECT * FROM messages
                        WHERE chat_id = ?
                        ORDER BY seq DESC
                        LIMIT ?
                    `)
                    .all(chatId, limit + 1) as unknown as MessageRow[];
            }
        } else {
            rows = this.db
                .prepare(`
                    SELECT * FROM messages
                    WHERE chat_id = ?
                    ORDER BY seq DESC
                    LIMIT ?
                `)
                .all(chatId, limit + 1) as unknown as MessageRow[];
        }

        const hasMore = rows.length > limit;
        const pageRows = hasMore ? rows.slice(0, limit) : rows;
        pageRows.reverse();

        const items = pageRows.map(mapMessageRow);
        const nextCursor = hasMore && items.length > 0 ? items[0].id : null;

        return { items, nextCursor, hasMore };
    }

    addMessage(message: Message): Message {
        this.db
            .prepare(`
                INSERT INTO messages (
                    id, chat_id, sender, author_name, text, created_at, status
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
            `)
            .run(
                message.id,
                message.chatId,
                message.sender,
                message.authorName,
                message.text,
                message.createdAt,
                message.status ?? "sent",
            );

        return { ...message };
    }
}
