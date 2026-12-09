const OPERATING_DOMAIN_RE = /operating (?:at|on)\s+([a-z0-9-]+(?:\.[a-z0-9-]+)+)/i;

export function stripUrlHost(url?: string): string {
  return (url || "").replace(/^https?:\/\//i, "").replace(/\/.*$/, "").trim();
}

export function extractOperatingDomain(text: string, fallbackUrl?: string): string {
  const match = text.match(OPERATING_DOMAIN_RE);
  if (match?.[1]) {
    return match[1].replace(/[.,]+$/, "");
  }
  return stripUrlHost(fallbackUrl);
}
