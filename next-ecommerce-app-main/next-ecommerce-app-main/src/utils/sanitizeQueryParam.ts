export function sanitizeQueryParam(str: string): string {
    return decodeURIComponent(str)
        .replace(/[^\w\s-]/g, "");
}