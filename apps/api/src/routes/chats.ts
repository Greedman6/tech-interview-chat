import type {
    BotReplyRequest,
    Chat,
    CreateChatRequest,
    Message,
    PaginatedMessagesResponse,
    SendMessageRequest,
    ToggleFavoriteResponse,
} from "@tech-interview-chat/shared";
import type { FastifyInstance } from "fastify";
import type { ChatService } from "../services/chatService.js";

interface ChatIdParams {
    id: string;
}

interface MessagesQuerystring {
    limit?: string;
    cursor?: string;
}

export async function registerChatRoutes(
    app: FastifyInstance,
    chatService: ChatService,
) {
    app.get<{ Reply: Chat[] }>("/api/chats", async () => {
        return chatService.listChats();
    });

    app.post<{ Body: CreateChatRequest; Reply: Chat }>(
        "/api/chats",
        async (request, reply) => {
            const created = chatService.createChat(request.body ?? { title: "" });
            return reply.code(201).send(created);
        },
    );

    app.get<{
        Params: ChatIdParams;
        Querystring: MessagesQuerystring;
        Reply: PaginatedMessagesResponse;
    }>("/api/chats/:id/messages", async (request) => {
        const parsedLimit = request.query.limit
            ? Number.parseInt(request.query.limit, 10)
            : 50;
        const limit = Number.isNaN(parsedLimit) ? 50 : parsedLimit;

        return chatService.getMessages(
            request.params.id,
            limit,
            request.query.cursor,
        );
    });

    app.post<{
        Params: ChatIdParams;
        Body: SendMessageRequest;
        Reply: Message;
    }>("/api/chats/:id/messages", async (request, reply) => {
        const message = chatService.sendMessage(
            request.params.id,
            request.body ?? { text: "" },
        );
        return reply.code(201).send(message);
    });

    app.patch<{
        Params: ChatIdParams;
        Reply: ToggleFavoriteResponse;
    }>("/api/chats/:id/favorite", async (request) => {
        const chat = chatService.toggleFavorite(request.params.id);
        return { chat };
    });

    app.patch<{
        Params: ChatIdParams;
        Reply: Chat;
    }>("/api/chats/:id/read", async (request) => {
        return chatService.markChatRead(request.params.id);
    });

    app.post<{
        Params: ChatIdParams;
        Body: BotReplyRequest;
        Reply: Message;
    }>("/api/chats/:id/bot-reply", async (request, reply) => {
        const message = await chatService.generateBotReply(
            request.params.id,
            request.body?.userText ?? "",
        );
        return reply.code(201).send(message);
    });
}
