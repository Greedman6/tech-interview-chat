import type { ApiErrorDetail } from "@tech-interview-chat/shared";
import { AppError } from "./errors.js";

interface ValidationIssue {
    path: PropertyKey[];
    message: string;
}

interface SafeParseSchema<T> {
    safeParse(
        input: unknown,
    ):
        | { success: true; data: T }
        | { success: false; error: { issues: ValidationIssue[] } };
}

export function parseWithSchema<T>(
    schema: SafeParseSchema<T>,
    input: unknown,
): T {
    const result = schema.safeParse(input);
    if (!result.success) {
        const details: ApiErrorDetail[] = result.error.issues.map((issue) => ({
            field: issue.path.map(String).join(".") || "body",
            message: issue.message,
        }));
        const message = details[0]?.message ?? "Некорректные входные данные";
        throw new AppError(400, "VALIDATION_ERROR", message, details);
    }
    return result.data;
}
