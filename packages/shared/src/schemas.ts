import { z } from "zod";

export const chatIdParamsSchema = z.object({
    id: z.string().trim().min(1, "Некорректный идентификатор чата").max(100),
});

export const createChatSchema = z.object({
    title: z
        .string({ error: "Укажите название чата" })
        .trim()
        .min(1, "Укажите название чата")
        .max(80, "Название чата не должно превышать 80 символов"),
    description: z
        .string()
        .trim()
        .max(200, "Описание не должно превышать 200 символов")
        .optional(),
});

export const sendMessageSchema = z.object({
    text: z
        .string({ error: "Введите текст сообщения перед отправкой" })
        .trim()
        .min(1, "Введите текст сообщения перед отправкой")
        .max(2000, "Сообщение не должно превышать 2000 символов"),
});

export const botReplySchema = z.object({
    userText: z
        .string({ error: "Текст сообщения обязателен" })
        .trim()
        .min(1, "Текст сообщения не может быть пустым")
        .max(2000, "Текст сообщения не должен превышать 2000 символов"),
});

export const getMessagesQuerySchema = z.object({
    limit: z.coerce
        .number({ error: "Параметр limit должен быть числом" })
        .int("Параметр limit должен быть целым числом")
        .min(1, "Параметр limit должен быть не меньше 1")
        .max(100, "Параметр limit должен быть не больше 100")
        .default(50),
    cursor: z.string().trim().min(1).max(100).optional(),
});

export type ChatIdParams = z.infer<typeof chatIdParamsSchema>;
export type CreateChatRequest = z.infer<typeof createChatSchema>;
export type SendMessageRequest = z.infer<typeof sendMessageSchema>;
export type BotReplyRequest = z.infer<typeof botReplySchema>;
export type GetMessagesQuery = z.infer<typeof getMessagesQuerySchema>;
