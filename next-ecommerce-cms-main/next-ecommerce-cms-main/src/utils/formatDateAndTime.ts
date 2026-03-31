export const formatDateAndTime = (date: string | undefined) => {
    if (!date) return "N/A";

    const options: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Jakarta',
        timeZoneName: 'short',
    };

    return new Intl.DateTimeFormat('id-ID', options).format(new Date(date));
};
