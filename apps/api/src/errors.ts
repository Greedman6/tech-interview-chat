import type { ApiErrorCode, ApiErrorDetail } from "@tech-interview-chat/shared";

export class AppError extends Error {
    constructor(
        public readonly statusCode: number,
        public readonly code: ApiErrorCode,
        message: string,
        public readonly details?: ApiErrorDetail[],
    ) {
        super(message);
        this.name = "AppError";
    }
}
