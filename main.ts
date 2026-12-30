// Reverse the lines of a text file, byte for byte.
//
// A line ends at LF (0x0A) and nowhere else. Every other byte, CR
// included, belongs to the line it stands in and is copied back
// exactly. The file is never decoded as text, so a BOM, NUL bytes,
// control characters, combining marks and characters outside the
// basic plane all pass through untouched.
//
// With a path as the first command-line argument the result goes to
// standard output. With no argument the program reads the only file
// in /input/<id>.in and writes /output/<id>.out with the same id,
// printing nothing.

import {
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

const LF = 0x0a;

// Return the input bytes with the lines in reverse order. The output
// joins the reversed lines with single LFs and ends with a final LF,
// so it is as long as the input, or one byte longer when the input
// does not end in LF. Empty input gives empty output.
function reverseLines(data: Buffer): Buffer {
  const len = data.length;
  if (len === 0) return Buffer.alloc(0);

  // Start offset of every line. A trailing LF ends the last line and
  // starts no further line, so a start is recorded only when a byte
  // follows the LF.
  const starts: number[] = [0];
  let at = data.indexOf(LF);
  while (at !== -1) {
    if (at + 1 < len) starts.push(at + 1);
    at = data.indexOf(LF, at + 1);
  }

  const endsWithLf = data[len - 1] === LF;
  const out = Buffer.alloc(endsWithLf ? len : len + 1);

  // Copy the lines back to front into one preallocated buffer, each
  // followed by its LF. The content of line k runs from starts[k] to
  // just before its LF: starts[k + 1] - 1 for every line but the
  // last, and len (or len - 1 when the file ends in LF) for the last.
  let pos = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const start = starts[k];
    const end =
      k + 1 < starts.length ? starts[k + 1] - 1 : endsWithLf ? len - 1 : len;
    data.copy(out, pos, start, end);
    pos += end - start;
    out[pos] = LF;
    pos += 1;
  }
  return out;
}

const argPath = process.argv[2];

if (argPath !== undefined) {
  process.stdout.write(reverseLines(readFileSync(argPath)));
} else {
  // The one regular file in /input, chosen deterministically.
  const names = readdirSync("/input")
    .filter((n) => statSync(join("/input", n)).isFile())
    .sort();
  const name = names.find((n) => n.endsWith(".in")) ?? names[0];
  const result = reverseLines(readFileSync(join("/input", name)));
  mkdirSync("/output", { recursive: true });
  const outName = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
  writeFileSync(join("/output", outName), result);
}
