// Fastest Top-10 Word Frequency Sprint in Node (entrypoint).
//
// Mirrors main.mjs for harnesses that look for a main.ts root.
// One pass over the raw bytes; short words are counted under a
// base-27 numeric key so the hot loop allocates no strings,
// and longer words fall back to a plain string map.

import fs from 'node:fs';

const SHORT_LIMIT = 10;

function decodeKey(key: number): string {
  let word = '';
  let rest = key;
  while (rest > 0) {
    const digit = rest % 27;
    word = String.fromCharCode(96 + digit) + word;
    rest = (rest - digit) / 27;
  }
  return word;
}

function solve(buf: Buffer): string {
  const shortCounts = new Map<number, number>();
  const longCounts = new Map<string, number>();
  let key = 0;
  let length = 0;
  let start = -1;

  const flush = (end: number): void => {
    if (length === 0) return;
    if (length <= SHORT_LIMIT) {
      shortCounts.set(key, (shortCounts.get(key) || 0) + 1);
    } else {
      const word = buf.toString('ascii', start, end);
      longCounts.set(word, (longCounts.get(word) || 0) + 1);
    }
    key = 0;
    length = 0;
    start = -1;
  };

  for (let i = 0; i < buf.length; i++) {
    const byte = buf[i];
    if (byte >= 97 && byte <= 122) {
      if (length === 0) start = i;
      if (length < SHORT_LIMIT) key = key * 27 + (byte - 96);
      length++;
    } else {
      flush(i);
    }
  }
  flush(buf.length);

  const rows: Array<[string, number]> = [];
  for (const [packed, count] of shortCounts) {
    rows.push([decodeKey(packed), count]);
  }
  for (const [word, count] of longCounts) {
    rows.push([word, count]);
  }
  rows.sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
  });
  const top = rows.slice(0, 10);
  if (top.length === 0) return '';
  return top.map(([word, count]) => word + ' ' + count).join('\n') + '\n';
}

function main(): void {
  const inputs = fs.existsSync('/input')
    ? fs.readdirSync('/input').filter((name) => name.endsWith('.in')).sort()
    : [];
  if (inputs.length > 0) {
    fs.mkdirSync('/output', { recursive: true });
    for (const name of inputs) {
      const result = solve(fs.readFileSync('/input/' + name));
      fs.writeFileSync('/output/' + name.slice(0, -3) + '.out', result);
    }
  } else {
    process.stdout.write(solve(fs.readFileSync(0)));
  }
}

main();
