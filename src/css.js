// Parse a CSS declaration string ("display:flex;gap:12px") into a React style
// object. Lets the design's inline styles be carried over almost verbatim.
export function css(str) {
  const out = {};
  if (!str) return out;
  for (const decl of str.split(';')) {
    const i = decl.indexOf(':');
    if (i === -1) continue;
    const rawProp = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!rawProp || !value) continue;
    // Custom properties (--x) are passed through untouched; everything else is
    // camelCased so React accepts it.
    const prop = rawProp.startsWith('--')
      ? rawProp
      : rawProp.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[prop] = value;
  }
  return out;
}
