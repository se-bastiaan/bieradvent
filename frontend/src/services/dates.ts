export function formatDate(dateStr?: string): string {
  if (!dateStr) return 'Onlangs';
  try {
    if (dateStr.length === 10 && dateStr.includes('-')) {
      const d = Temporal.PlainDate.from(dateStr);
      return d.toLocaleString('nl-NL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
    const d = Temporal.Instant.from(dateStr);
    return d.toLocaleString('nl-NL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    try {
      const d = Temporal.PlainDate.from(dateStr.slice(0, 10));
      return d.toLocaleString('nl-NL', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  }
}
