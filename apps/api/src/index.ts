import { buildApp } from "./app.js";

const PORT = Number(process.env.PORT ?? 3001);
const HOST = process.env.HOST ?? "0.0.0.0";

async function start() {
    const app = await buildApp();

    const shutdown = async () => {
        await app.close();
        process.exit(0);
    };

    process.on("SIGINT", () => void shutdown());
    process.on("SIGTERM", () => void shutdown());

    await app.listen({ port: PORT, host: HOST });
}

void start();
