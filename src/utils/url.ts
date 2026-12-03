/**
 * Sanitizes a user-provided URL and ensures it uses http:// or https://.
 * Returns null if the URL is empty or uses an unsafe protocol (e.g. javascript:).
 */
export function normalizeSafeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }

  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatDomainLabel(rawUrl: string): string {
  const safe = normalizeSafeUrl(rawUrl);
  if (!safe) return '';
  try {
    const host = new URL(safe).hostname.replace(/^www\./, '');
    return host;
  } catch {
    return '';
  }
}
