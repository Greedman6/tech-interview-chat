import type { HealthResponse } from "@tech-interview-chat/shared";
import type { FastifyInstance } from "fastify";

export async function registerHealthRoutes(app: FastifyInstance) {
    app.get<{ Reply: HealthResponse }>("/health", async () => {
        return {
            status: "ok",
            timestamp: new Date().toISOString(),
        };
    });
}
