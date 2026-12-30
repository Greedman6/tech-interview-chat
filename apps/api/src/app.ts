import cors from "@fastify/cors";
import type { ApiErrorResponse } from "@tech-interview-chat/shared";
import Fastify from "fastify";
import { createDatabase } from "./db/database.js";
import { AppError } from "./errors.js";
import { SqliteChatRepository } from "./repositories/sqliteChatRepository.js";
import { registerChatRoutes } from "./routes/chats.js";
import { registerHealthRoutes } from "./routes/health.js";
import { ChatService } from "./services/chatService.js";

export interface BuildAppOptions {
    dbPath?: string;
}

export async function buildApp(options: BuildAppOptions = {}) {
    const app = Fastify({ logger: true });

    await app.register(cors, {
        origin: process.env.CORS_ORIGIN ?? true,
    });

    const db = createDatabase(options.dbPath);
    const repository = new SqliteChatRepository(db);
    const chatService = new ChatService(repository);

    app.addHook("onClose", async () => {
        db.close();
    });

    app.setErrorHandler((error, _request, reply) => {
        if (error instanceof AppError) {
            const payload: ApiErrorResponse = {
                error: {
                    code: error.code,
                    message: error.message,
                    ...(error.details ? { details: error.details } : {}),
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
