# Rattle & AnTT for VS Code (community)

Syntax highlighting, snippets and a language server for [Rattle](https://github.com/anthropics/rattle) (`.rt`) and AnTT (`.antt`), the proof language in which Rattle's contracts and proofs are written.

> Unofficial. This extension is not made or endorsed by Anthropic. Rattle itself is a research preview, and is not maintained or security audited. See [its README](https://github.com/anthropics/rattle#readme).

![Rattle code with its contracts highlighted as AnTT](images/screenshot.png)

## What it does

### AnTT's language server

With `antt` installed, `.antt` files get what AnTT's own server, `antt lsp`, offers:

- **errors and goals as you type**, such as *the two types are `Path ℕ 2 0` (expected) and `Path ℕ 2 2` (found)*, or `⊢ ℕ` at a hole
- **semantic highlighting** from the checker, which colors mixfix names that no regular grammar can
- **hover** for types, **go to definition**, and **format document**

Install `antt` with one line, on Linux or in WSL:

```sh
curl -fsSL https://raw.githubusercontent.com/fakhrul62/rattle-dev/main/install-antt.sh | sh
```

`antt` runs on x86-64 Linux. On Windows or macOS, open your folder in WSL, a dev container or a Codespace: the extension runs on that side. Without `antt`, it says so once and keeps highlighting. Settings: `antt.path` and `antt.languageServer.enable`. Command: **AnTT: Restart Language Server**.

### Highlighting and snippets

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

`npm test` runs two checks of the grammars with `vscode-textmate`, the engine that VS Code itself uses:

1. **Scope checks** (`test/snapshots.js`): 38 assertions on a fixture of real Rattle, such as "`≡` in an `ensures` is AnTT" and "the `if` after the clause is not".
2. **The corpus** (`test/corpus.js`): tokenizes every `.rt` file in a checkout of `anthropics/rattle` and checks that each ends back at top level, so that no clause, string or comment swallows the rest of a file. At the initial release, all 8,002 files pass, with one deliberate exception: a compiler error test whose `prove! { -- }}` comments out its own closing braces.

```sh
npm install
git clone --depth 1 https://github.com/anthropics/rattle ../upstream   # on Windows, clone in WSL: some paths are reserved names
npm test
```

Two more:

3. **The language server** (`npm run test:lsp ANTT LIB`, as `node test/lsp.js ANTT LIB`): speaks LSP to `antt lsp` as VS Code does, on a project with a proof, a hole and a wrong proof, and checks the error, the goal, hover, go-to-definition and semantic tokens.
4. **VS Code itself** (`node test/vscode/run.js`): starts VS Code with the extension and checks that it activates, without blocking when `antt` is missing.

## Install

- From a release: download the `.vsix` from [Releases](https://github.com/fakhrul62/rattle-vscode/releases), then run **Extensions: Install from VSIX...** in VS Code.
- From source: `npm install && npx vsce package`, then install the `.vsix` that it makes.

## Limits

- The language server covers `.antt` files. For `.rt` files there is highlighting only: Rattle's goals come from a build, `bazel run //PACKAGE:NAME.dev`, which needs the compiler.
- A clause is recognized when its `{` is on the same line as its keyword, which is how Rattle's code and docs write them (the reference says a clause of several lines starts below its `{`).
- Contextual clause words (`always`, `canceled`, `spec`, `borrowed`) are recognized at the start of a line, so that a variable named `spec` elsewhere isn't mistaken for one.

## License

Apache 2.0. The AnTT grammar is Anthropic's, copied unchanged under Apache 2.0; see [NOTICE](NOTICE). The language client bundles MIT-licensed packages, listed with their licenses in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
