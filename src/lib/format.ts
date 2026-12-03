export function formatZar(cents: number) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
  }).format(cents / 100);
}

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function addBusinessDays(from: Date, days: number) {
  const date = new Date(from);
  let left = Math.max(0, days);
  while (left > 0) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) left -= 1;
  }
  return date;
}

export function addMonths(from: Date, months: number) {
  const date = new Date(from);
  date.setMonth(date.getMonth() + months);
  return date;
}
