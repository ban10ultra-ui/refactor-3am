// The 3 A.M. Refactor Commit Message, in One Line — make.fun entry.
// Writes one line to /output/entry.txt (local ./output/entry.txt fallback),
// validates the gate (UTF-8, 1-160 characters, not only whitespace, one line),
// then reads the file back and verifies it byte for byte. Node stdlib only.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "refactor: I finally deleted the legacy payments module everyone feared; it was just two functions and a comment saying DO NOT DELETE";

function charCount(text: string): number {
  return [...text].length;
}

function validateGate(text: string, label: string): void {
  // UTF-8 round-trip with a fatal decoder: rejects anything not valid UTF-8.
  const bytes = Buffer.from(text, "utf8");
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (decoded !== text) {
    throw new Error(`${label}: UTF-8 round-trip mismatch`);
  }
  const chars = charCount(text);
  if (chars < 1 || chars > 160) {
    throw new Error(`${label}: gate failed, ${chars} characters (must be 1-160)`);
  }
  if (text.trim().length === 0) {
    throw new Error(`${label}: gate failed, entry is only white space`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error(`${label}: gate failed, entry must be one line`);
  }
}

function writeEntry(): string {
  const bytes = Buffer.from(ENTRY, "utf8");
  try {
    mkdirSync("/output", { recursive: true });
    const target = "/output/entry.txt";
    writeFileSync(target, bytes);
    return target;
  } catch {
    const dir = join(process.cwd(), "output");
    mkdirSync(dir, { recursive: true });
    const target = join(dir, "entry.txt");
    writeFileSync(target, bytes);
    return target;
  }
}

validateGate(ENTRY, "entry");

const target = writeEntry();

const readBackBytes = readFileSync(target);
const readBack = new TextDecoder("utf-8", { fatal: true }).decode(readBackBytes);
validateGate(readBack, "read-back");
if (!readBackBytes.equals(Buffer.from(ENTRY, "utf8"))) {
  throw new Error("read-back: file bytes do not match the entry");
}

const sha256 = createHash("sha256").update(readBackBytes).digest("hex");
console.log(readBack);
console.log(`wrote: ${target}`);
console.log(`characters: ${charCount(readBack)}`);
console.log(`bytes: ${readBackBytes.length}`);
console.log(`sha256: ${sha256}`);
console.log("gate: PASS (UTF-8, 1-160 characters, not only white space, one line)");
console.log("read-back: PASS (byte-identical)");
