// Mulberry32 with a serializable cursor. Planning a move on a copy never
// advances the shuffle stream of the live game.
export function seedNumber(value) {
  if (value == null) return crypto.getRandomValues(new Uint32Array(1))[0];
  if (/^\d+$/.test(value)) return Number(value) >>> 0;
  let hash = 2166136261;
  for (const char of value) {
    hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
  }
  return hash >>> 0;
}

export function random(stream) {
  stream.cursor = (stream.cursor + 0x6d2b79f5) >>> 0;
  let n = stream.cursor;
  n = Math.imul(n ^ n >>> 15, n | 1);
  n ^= n + Math.imul(n ^ n >>> 7, n | 61);
  return ((n ^ n >>> 14) >>> 0) / 4294967296;
}

export function shuffle(cards, stream) {
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random(stream) * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
