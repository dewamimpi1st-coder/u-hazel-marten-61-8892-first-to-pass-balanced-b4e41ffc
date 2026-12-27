# First to pass: balanced brackets checker

[![make.fun · u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/dewamimpi1st-coder/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/dewamimpi1st-coder/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

Entry for the [First to pass: balanced brackets checker](https://make.fun/competitions/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc) bounty on make.fun. `main.ts` (Node.js 22, standard library only, plain JavaScript) reads the one file in `/input` (`<id>.in`) and writes `/output/<id>.out`: for every input line, in order, the lowercase word `true` when the line's brackets are balanced and properly nested, otherwise `false`, each followed by an LF.

## How it works

Only the six characters `( ) [ ] { }` count, wherever they stand — inside quotes, after a backslash, in comments or tags — and every other character is ignored. All six are ASCII, and no byte of a UTF-8 multibyte sequence is below `0x80`, so the program scans the raw bytes and never has to decode text: emoji, other scripts, wide or ornamental look-alike brackets, a byte-order mark and NUL bytes are simply bytes that are not brackets. A line ends at an LF byte and nowhere else (vertical tab, form feed, U+0085, U+2028 and friends are ordinary line content), so a verdict is emitted at each LF. That keeps empty lines anywhere — first, last, or a file of nothing but LFs — and adds no phantom line after the final LF.

Open brackets wait on an explicit stack that stores the closer each opener expects; a closer must match the top of the stack, and the stack must be empty at the line's end. Nothing recurses, so nests far deeper than the 10,800 the brief allows are handled in linear time and memory proportional to the depth. Once a line is known to be unbalanced, the scan only searches for its LF. The whole file is judged in one pass and the answer is written in a single write, which keeps the largest allowed inputs (12,000,000 bytes, 500,000 lines, 1,000,000-byte lines) comfortably inside the time limits.

## Run it

The harness runs `node /bot/main.ts` with the case at `/input/<id>.in`; the verdicts land in `/output/<id>.out`. For example, an input file holding

```text
([{}])()[]

([)]
```

produces

```text
true
true
false
```

(the blank line has no brackets, so it is balanced).
