import {
    botReplySchema,
    type Chat,
    chatIdParamsSchema,
    createChatSchema,
    getMessagesQuerySchema,
    type Message,
    type PaginatedMessagesResponse,
    sendMessageSchema,
    type ToggleFavoriteResponse,
} from "@tech-interview-chat/shared";
import type { FastifyInstance } from "fastify";
import type { ChatService } from "../services/chatService.js";
import { parseWithSchema } from "../validation.js";

export async function registerChatRoutes(
    app: FastifyInstance,
    chatService: ChatService,
) {
    app.get<{ Reply: Chat[] }>("/api/chats", async () => {
        return chatService.listChats();
    });

    app.post<{ Reply: Chat }>("/api/chats", async (request, reply) => {
        const body = parseWithSchema(createChatSchema, request.body);
        const created = chatService.createChat(body);
        return reply.code(201).send(created);
    });

    app.get<{ Reply: PaginatedMessagesResponse }>(
        "/api/chats/:id/messages",
        async (request) => {
            const params = parseWithSchema(chatIdParamsSchema, request.params);
            const query = parseWithSchema(getMessagesQuerySchema, request.query);

            return chatService.getMessages(params.id, query.limit, query.cursor);
        },
    );

    app.post<{ Reply: Message }>(
        "/api/chats/:id/messages",
        async (request, reply) => {
            const params = parseWithSchema(chatIdParamsSchema, request.params);
            const body = parseWithSchema(sendMessageSchema, request.body);
            const message = chatService.sendMessage(params.id, body);
            return reply.code(201).send(message);
        },
    );

    app.patch<{ Reply: ToggleFavoriteResponse }>(
        "/api/chats/:id/favorite",
        async (request) => {
            const params = parseWithSchema(chatIdParamsSchema, request.params);
            const chat = chatService.toggleFavorite(params.id);
            return { chat };
        },
    );

    app.patch<{ Reply: Chat }>("/api/chats/:id/read", async (request) => {
        const params = parseWithSchema(chatIdParamsSchema, request.params);
        return chatService.markChatRead(params.id);
    });

    app.post<{ Reply: Message }>(
        "/api/chats/:id/bot-reply",
        async (request, reply) => {
            const params = parseWithSchema(chatIdParamsSchema, request.params);
            const body = parseWithSchema(botReplySchema, request.body);
            const message = await chatService.generateBotReply(
                params.id,
                body.userText,
            );
            return reply.code(201).send(message);
        },
    );
}
