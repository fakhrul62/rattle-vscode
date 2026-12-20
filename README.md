# Rattle & AnTT for VS Code (community)

Syntax highlighting, brackets, comments and snippets for [Rattle](https://github.com/anthropics/rattle) (`.rt`) and AnTT (`.antt`), the proof language in which Rattle's contracts and proofs are written.

> Unofficial. This extension is not made or endorsed by Anthropic. Rattle itself is a research preview, and is not maintained or security audited. See [its README](https://github.com/anthropics/rattle#readme).

![Rattle code with its contracts highlighted as AnTT](images/screenshot.png)

## What it does

- **Rattle code is highlighted like Rust**, with Rattle's own keywords: `requires`, `ensures`, `ghost`, `final`, `do`. The keyword list follows the compiler's lexer, `rattle/compiler/syntax/src/keyword.rt`.
- **The text of a contract is highlighted as AnTT**, the language that it is written in:
  - the clauses `requires`, `ensures`, their named forms (`ensures sum { .. }`), `requires*`/`ensures*`, the `io` forms, `always io`, `total_if`, `panics_only_if`, `canceled`, `spec` and `borrowed`
  - `ghost { from .. use .. };` imports, `ghost` fields (`ghost even: { n % 2 ≡ 0 }`) and members (`ghost Value = { ℕ };`)
  - `prove! { .. }`
- **AnTT files** use the grammar that ships with Rattle, in `antt/editors`.
- **Brackets and pairs** for both languages, including AnTT's `⦃ ⦄`, `⟦ ⟧` and `« »`, and `--` / `{- -}` comments.
- **Snippets** for the common shapes: a function with a contract (`fnc`), `#[total]` functions (`fntotal`), IO contracts (`fnio`), structs with an invariant (`structinv`), `impl Model` (`implmodel`), and in `.antt` files the proof file header (`proofs`), a goal's answer (`answer`) and `Invariants.antt` (`invariants`).

```rattle
#[total]
pub fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```

## How it is tested

`npm test` runs two checks with `vscode-textmate`, the engine that VS Code itself uses:

1. **Scope checks** (`test/snapshots.js`): 38 assertions on a fixture of real Rattle, such as "`≡` in an `ensures` is AnTT" and "the `if` after the clause is not".
2. **The corpus** (`test/corpus.js`): tokenizes every `.rt` file in a checkout of `anthropics/rattle` and checks that each ends back at top level, so that no clause, string or comment swallows the rest of a file. At the initial release, all 8,002 files pass, with one deliberate exception: a compiler error test whose `prove! { -- }}` comments out its own closing braces.

```sh
npm install
git clone --depth 1 https://github.com/anthropics/rattle ../upstream   # on Windows, clone in WSL: some paths are reserved names
npm test
```

## Install

- From a release: download the `.vsix` from [Releases](https://github.com/fakhrul62/rattle-vscode/releases), then run **Extensions: Install from VSIX...** in VS Code.
- From source: `npm install && npx vsce package`, then install the `.vsix` that it makes.

## Limits

- This is highlighting only. There is no language server, so there are no errors, goals or go-to-definition. For those, build Rattle and use `bazel run //PACKAGE:NAME.dev`.
- A clause is recognized when its `{` is on the same line as its keyword, which is how Rattle's code and docs write them (the reference says a clause of several lines starts below its `{`).
- Contextual clause words (`always`, `canceled`, `spec`, `borrowed`) are recognized at the start of a line, so that a variable named `spec` elsewhere isn't mistaken for one.

## License

Apache 2.0. The AnTT grammar is Anthropic's, copied unchanged under Apache 2.0; see [NOTICE](NOTICE).
