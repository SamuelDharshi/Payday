/** A symmetric 5x5 pixel pattern derived from an agent id. Deterministic: the same id gives the same art. */
export function identicon(seed: string): boolean[][] {
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const rows: boolean[][] = [];
  for (let y = 0; y < 5; y++) {
    const half = [0, 1, 2].map((x) => ((hash >>> (y * 3 + x)) & 1) === 1);
    rows.push([half[0]!, half[1]!, half[2]!, half[1]!, half[0]!]);
  }
  return rows;
}
