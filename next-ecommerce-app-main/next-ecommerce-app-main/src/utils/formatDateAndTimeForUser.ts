export const formatDateAndTimeForUser = (date: string | undefined) => {
  if (!date) return "N/A";

  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Jakarta',
  };

  const formattedDateTime = new Intl.DateTimeFormat('en-US', options).format(new Date(date));

  return formattedDateTime;
};
