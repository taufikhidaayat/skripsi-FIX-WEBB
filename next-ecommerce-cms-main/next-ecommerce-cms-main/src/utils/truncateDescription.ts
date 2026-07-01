export function truncateDescription(desc: string | null | undefined, maxLength: number): string {
    if (!desc) return "";
    if (desc.length > maxLength) {
        return desc.substring(0, maxLength) + '...';
    }
    return desc;
}
