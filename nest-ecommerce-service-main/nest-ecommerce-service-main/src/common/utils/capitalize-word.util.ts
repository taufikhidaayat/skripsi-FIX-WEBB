export function capitalizeWords(text) {
  return text
    .split(' ')
    .map(
      (word) =>
        word.charAt(0).toLocaleUpperCase() + word.slice(1).toLocaleLowerCase(),
    )
    .join(' ');
}
