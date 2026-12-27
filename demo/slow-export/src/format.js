export function formatDate(date) {
  const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
  return formatter.format(date);
}

export function formatMoney(cents) {
  return (cents / 100).toFixed(2);
}
