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

function parseCorsOrigin(value?: string): boolean | string | string[] {
    if (!value || value.trim() === "" || value.trim() === "*") {
        return true;
    }

    const origins = value
        .split(",")
        .map((origin) => origin.trim().replace(/\/$/, ""))
        .filter(Boolean);

    if (origins.length === 0) {
        return true;
    }

    return origins.length === 1 ? origins[0] : origins;
}

export async function buildApp(options: BuildAppOptions = {}) {
    const app = Fastify({ logger: true });

    await app.register(cors, {
        origin: parseCorsOrigin(process.env.CORS_ORIGIN),
        methods: ["GET", "HEAD", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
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
