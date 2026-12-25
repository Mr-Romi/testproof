// A deletion leaves no new lines. Select the nearest remaining line.
export function ranges(file, source, patch) {
  const lines = source.split(/\r?\n/);
  if (lines.at(-1) === "") lines.pop();
  const selected = new Set();
  for (const match of patch.matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
    const start = Number(match[1]);
    const count = Number(match[2] ?? 1);
    if (!count && lines.length) selected.add(Math.min(start + 1, lines.length));
    for (let i = start; i < start + count; i++) selected.add(i);
  }
  return [...selected].filter(i => lines[i - 1]?.trim())
    .map(i => file + ":" + i + ":0-" + i + ":" + lines[i - 1].length);
}
