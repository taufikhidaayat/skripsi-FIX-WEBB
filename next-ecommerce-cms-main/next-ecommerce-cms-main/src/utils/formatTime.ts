export const formatTime = (date: string | undefined) => {
    if (!date) return "N/A";

    const formattedTime = new Date(date).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });

    return formattedTime;
};
