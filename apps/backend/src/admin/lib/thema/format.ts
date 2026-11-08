/** "hoje às 19:42", "ontem às 19:42" ou "5 de nov. às 19:42", sempre no fuso da loja. */
export function formatWhen(
  iso: string,
  timeZone: string,
  now: Date = new Date()
): string {
  const d = new Date(iso)
  const day = (x: Date) =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(x)
  const time = new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d)

  const target = day(d)
  if (target === day(now)) {
    return `hoje às ${time}`
  }
  if (target === day(new Date(now.getTime() - 24 * 60 * 60 * 1000))) {
    return `ontem às ${time}`
  }
  const date = new Intl.DateTimeFormat("pt-BR", {
    timeZone,
    day: "numeric",
    month: "short",
  }).format(d)
  return `${date} às ${time}`
}
