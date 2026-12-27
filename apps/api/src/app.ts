import cors from "@fastify/cors";
import type { ApiErrorResponse } from "@tech-interview-chat/shared";
import Fastify from "fastify";
import { AppError } from "./errors.js";
import { InMemoryChatRepository } from "./repositories/chatRepository.js";
import { registerChatRoutes } from "./routes/chats.js";
import { registerHealthRoutes } from "./routes/health.js";
import { ChatService } from "./services/chatService.js";

export async function buildApp() {
    const app = Fastify({ logger: true });

    await app.register(cors, {
        origin: process.env.CORS_ORIGIN ?? true,
    });

    const repository = new InMemoryChatRepository();
    const chatService = new ChatService(repository);

    app.setErrorHandler((error, _request, reply) => {
        if (error instanceof AppError) {
            const payload: ApiErrorResponse = {
                error: {
                    code: error.code,
                    message: error.message,
                },
            };
            return reply.code(error.statusCode).send(payload);
        }

        app.log.error(error);
        const payload: ApiErrorResponse = {
            error: {
                code: "INTERNAL_ERROR",
                message: "Внутренняя ошибка сервера",
            },
        };
        return reply.code(500).send(payload);
    });

    await registerHealthRoutes(app);
    await registerChatRoutes(app, chatService);

    return app;
}
