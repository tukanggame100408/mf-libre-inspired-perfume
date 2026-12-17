// make.fun entry writer — Kitchen Perfumery: An Inspired-by Libre Recipe
// Writes the fixed competition entry text to /output/entry.txt (UTF-8, LF, no BOM).
// Node runtime shims: keep the file dependency-free (no @types/node required).
declare const process: { exit(code: number): never; stdout: { write(s: string): void } };
declare const Buffer: { byteLength(s: string, enc: string): number };
declare function require(id: string): any;

const { mkdirSync, writeFileSync, readFileSync, statSync } = require("node:fs") as {
  mkdirSync(p: string, o: { recursive: boolean; mode: number }): void;
  writeFileSync(p: string, s: string, o: { encoding: "utf8" }): void;
  readFileSync(p: string, enc: "utf8"): string;
  statSync(p: string): { size: number };
};
const { dirname, resolve } = require("node:path") as {
  dirname(p: string): string;
  resolve(p: string): string;
};

const ENTRY = `Libre-Inspired Perfume (30 g bottle, an original interpretation)
Top: 0.6 g lavender, 1.6 g mandarin, 0.4 g blackcurrant, 0.2 g petitgrain
Heart: 0.8 g lavender absolute, 0.3 g orange blossom, 0.2 g jasmine
Base: 1.2 g musk, 0.6 g vanilla, 0.4 g cedar, 0.2 g ambergris
Carrier: 22 g perfumer's alcohol (96%)
Steps:
1. Weigh the top notes into a glass vial, then the heart, then the base.
2. Add the alcohol, cap and swirl for 30 seconds.
3. Macerate 4 weeks in a cool dark cupboard, shaking gently once a day.
4. Chill 24 h and filter through a coffee filter into the bottle.
Safety: patch-test on your inner wrist and wait 24 h before wearing.
`;

const OUT = resolve("/output/entry.txt");
const MIN = 1;
const MAX = 800;

function fail(msg: string): never {
  console.error(`entry writer: ${msg}`);
  process.exit(1);
}

function buildEntry(): string {
  // Normalize to LF and guarantee a single trailing newline.
  const text = ENTRY.replace(/\r\n?/g, "\n").replace(/\n+$/u, "\n");
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes < MIN || bytes > MAX) {
    fail(`entry size ${bytes} outside ${MIN}..${MAX}`);
  }
  if (!text.trim()) fail("entry is whitespace only");
  return text;
}

function main(): void {
  const text = buildEntry();
  mkdirSync(dirname(OUT), { recursive: true, mode: 0o755 });
  writeFileSync(OUT, text, { encoding: "utf8" });
  const written = readFileSync(OUT, "utf8");
  if (written !== text) fail("readback mismatch after write");
  const size = statSync(OUT).size;
  if (size < MIN || size > MAX) fail(`on-disk size ${size} outside range`);
  console.log(`wrote ${OUT}`);
  console.log(`chars=${text.length} bytes=${size}`);
  console.log("---");
  process.stdout.write(written);
  console.log("---");
  console.log("ok");
}

main();
