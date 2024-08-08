export const convertTimestampToPolishDate = (
  timestamp: number,
  showHour: boolean = false,
) => {
  const date = new Date(timestamp)

  const timeOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Warsaw',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }

  const dateOptions: Intl.DateTimeFormatOptions = {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }

  const timeFormatter = new Intl.DateTimeFormat('pl-PL', timeOptions)
  const dateFormatter = new Intl.DateTimeFormat('pl-PL', dateOptions)

  if (showHour) {
    return `${timeFormatter.format(date)} ${dateFormatter.format(date)}`
  } else {
    return dateFormatter.format(date)
  }
}
