// Balanced brackets checker.
//
// Reads the single /input/<id>.in file and writes /output/<id>.out with one
// verdict per input line: "true" when the line's brackets are balanced and
// properly nested, otherwise "false", each followed by an LF.
//
// Only the six ASCII bytes ( ) [ ] { } count; every other byte is ignored.
// That makes a byte scan exact for UTF-8 input: no multibyte sequence ever
// contains a byte below 0x80, so brackets, quotes, escapes, a BOM, NULs and
// look-alike brackets from other scripts need no special handling at all.
// A line ends at an LF byte and nowhere else, so verdicts are emitted at
// each LF: an empty last line (file ending in two LFs) still gets its own
// verdict, and no phantom line is added after the final LF.
//
// The open brackets live on an explicit stack (the closer each opener
// expects), never on the call stack, so nests tens of thousands deep are
// fine. Once a line is known to be unbalanced the scan only looks for its
// LF, which keeps long faulty lines cheap. One pass over the bytes, one
// output string built from per-line pieces, one write at the end.

const fs = require("node:fs");
const path = require("node:path");

const LF = 10;
const OPEN_PAREN = 40; // (
const CLOSE_PAREN = 41; // )
const OPEN_SQUARE = 91; // [
const CLOSE_SQUARE = 93; // ]
const OPEN_CURLY = 123; // {
const CLOSE_CURLY = 125; // }

function findInputFile() {
  // Sorted, so the choice is the same on every run even if the directory
  // listing order is not: the brief promises exactly one file, but two
  // runs of the entry must write identical bytes whatever happens.
  const names = fs.readdirSync("/input").sort();
  for (const name of names) {
    if (name.endsWith(".in")) {
      return name;
    }
  }
  if (names.length === 0) {
    throw new Error("no input file in /input");
  }
  return names[0];
}

function expectedCloser(opener) {
  if (opener === OPEN_PAREN) {
    return CLOSE_PAREN;
  }
  if (opener === OPEN_SQUARE) {
    return CLOSE_SQUARE;
  }
  return CLOSE_CURLY;
}

function judge(data) {
  const verdicts = [];
  let stack = new Uint8Array(4096);
  let depth = 0;
  let broken = false;
  let lineHasBytes = false;

  for (let i = 0; i < data.length; i++) {
    const byte = data[i];

    if (byte === LF) {
      if (!broken && depth === 0) {
        verdicts.push("true\n");
      } else {
        verdicts.push("false\n");
      }
      depth = 0;
      broken = false;
      lineHasBytes = false;
      continue;
    }

    lineHasBytes = true;
    if (broken) {
      continue;
    }

    if (byte === OPEN_PAREN || byte === OPEN_SQUARE || byte === OPEN_CURLY) {
      if (depth === stack.length) {
        const grown = new Uint8Array(stack.length * 2);
        grown.set(stack);
        stack = grown;
      }
      stack[depth] = expectedCloser(byte);
      depth++;
    } else if (
      byte === CLOSE_PAREN ||
      byte === CLOSE_SQUARE ||
      byte === CLOSE_CURLY
    ) {
      if (depth === 0 || stack[depth - 1] !== byte) {
        broken = true;
      } else {
        depth--;
      }
    }
    // Every other byte is ignored entirely.
  }

  // The brief promises a trailing LF, so normally nothing is pending here.
  // If bytes ever followed the last LF they would form one more line, and
  // it still deserves a verdict rather than silence.
  if (lineHasBytes) {
    if (!broken && depth === 0) {
      verdicts.push("true\n");
    } else {
      verdicts.push("false\n");
    }
  }

  return verdicts.join("");
}

function main() {
  const inputName = findInputFile();
  const id = inputName.endsWith(".in") ? inputName.slice(0, -3) : inputName;
  const data = fs.readFileSync(path.join("/input", inputName));
  const answer = judge(data);
  fs.mkdirSync("/output", { recursive: true });
  fs.writeFileSync(path.join("/output", id + ".out"), answer);
}

main();
