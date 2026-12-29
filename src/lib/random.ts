// MT19937, matching the 32-bit sequence used for the original print studies.
// A fixed seed means that a reset, or a different display size, keeps the same subject.
export function random(seed: number) {
  const v = new Uint32Array(624);
  v[0] = seed;
  for (let i = 1; i < 624; i++) v[i] = Math.imul(1812433253, v[i - 1] ^ (v[i - 1] >>> 30)) + i;
  let n = 0;
  return () => {
    const x = (v[n] & 0x80000000) | (v[(n + 1) % 624] & 0x7fffffff);
    let t = (v[n] = v[(n + 397) % 624] ^ (x >>> 1) ^ (x & 1 ? 0x9908b0df : 0));
    n = (n + 1) % 624;
    t ^= t >>> 11;
    t ^= (t << 7) & 0x9d2c5680;
    t ^= (t << 15) & 0xefc60000;
    return ((t ^ (t >>> 18)) >>> 0) / 4294967296;
  };
}
