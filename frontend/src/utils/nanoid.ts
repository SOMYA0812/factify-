// Simple unique-id utility (avoids importing uuid)
export function nanoid(len = 12): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(len)))
    .map(b => b.toString(36))
    .join('')
    .slice(0, len);
}
