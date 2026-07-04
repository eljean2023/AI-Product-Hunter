export function buildLeadsHref(
  current: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>,
  basePath = "/dashboard/leads",
): string {
  const params = new URLSearchParams();
  const merged = { ...current, ...overrides };

  for (const [key, value] of Object.entries(merged)) {
    if (value) params.set(key, value);
  }

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}
