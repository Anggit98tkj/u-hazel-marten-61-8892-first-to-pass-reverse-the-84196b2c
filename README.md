# Reverse the lines of a file

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c) [![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/Anggit98tkj/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c) [![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/Anggit98tkj/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c)

Entry for the make.fun bounty at https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-reverse-the-84196b2c

## What it does

`main.ts` reads a text file and writes its lines in reverse order, byte for byte. It works on the raw bytes and never decodes the file as text, so nothing in a line can be repaired, trimmed, normalised or dropped on the way through.

A line ends at LF (0x0A) and nowhere else. The reversed lines are joined by single LFs with a final LF after the last line, so the output is exactly as long as the input, or one byte longer when the input does not end in LF.

The method is one pass to record where each line starts (using `Buffer.indexOf` for LF), then one pass copying the lines back to front into a single preallocated buffer. That stays linear and fast at the stated bounds of 1,000,000 lines and 10,000,000 bytes, with no per line writes and no quadratic list building.

## How to run

Node 22, no dependencies, standard library only.

With a path argument, the result goes to standard output:

```
node main.ts path/to/input.txt
```

With no argument, the program reads the only file `/input/<id>.in` and writes `/output/<id>.out` with the same id, printing nothing. This is the form the make.fun grader uses.

## Edge cases handled

- Empty input produces empty output, and the output file is still written.
- A single LF is one empty line and gives back a single LF. Two LFs give two LFs.
- `a` LF LF (lines `a` and an empty line) gives LF `a` LF.
- A trailing LF ends the last line; no extra empty line follows it.
- A last line without LF still counts as a line and gains an LF in the output, so `a` LF `b` and `a` LF `b` LF both give `b` LF `a` LF.
- CR belongs to its line and is preserved where it stood, before an LF, in the middle, or alone on a line: `a` CR LF `b` gives `b` LF `a` CR LF. The LF the program adds is LF alone, never CR LF.
- Other characters some readers treat as line ends (vertical tab, form feed, U+0085, U+2028, U+2029) are ordinary line content here.
- Spaces and tabs at either end of a line, lines of blanks alone, and empty lines anywhere are kept exactly.
- NUL and other control characters, a BOM (U+FEFF) as the first character or anywhere else, combining marks, and characters of many scripts including outside the basic plane all pass through untouched, because the bytes are never decoded.
- Long lines up to 2,000,000 bytes and files up to 1,000,000 lines are handled in linear time with one output buffer and one write, and the answer is fully written before the program ends (synchronous write in grader mode, natural exit in argument mode).

## Licence

MIT, see `LICENSE`.
