export const convertTimestampToPolishDate = (timestamp: number) => {
  const date = new Date(timestamp)

  const options: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',

    hour12: false,
  }

  return new Intl.DateTimeFormat('pl-PL', options).format(date)
}
