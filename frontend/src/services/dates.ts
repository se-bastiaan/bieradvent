export function formatDate(dateStr?: string): string {
  if (!dateStr) return 'Onlangs';
  try {
    const d = Temporal.Instant.from(dateStr);
    return d.toLocaleString('nl-NL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}
