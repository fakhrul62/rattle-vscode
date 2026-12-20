# Changelog

## 0.2.0

- AnTT's language server for `.antt` files: errors and goals as you type, semantic highlighting, hover, go to definition and formatting. It starts `antt lsp`, from `antt.path` or `PATH`.
- Runs on the workspace side, so it works in WSL, dev containers and Codespaces.
- Without `antt`, one message with a link to a prebuilt download, and a "Don't show again".

## 0.1.0

- First release.
- Rattle (`.rt`) grammar: keywords from the compiler's lexer, attributes, raw strings, lifetimes, named impls, `&pin mut`, `asm fn`.
- Contract clauses (`requires`, `ensures`, `requires*`, `ensures io`, `always io`, `total_if`, `panics_only_if`, `canceled`, `spec`, `borrowed`), `ghost` blocks, fields and members, and `prove!` are highlighted as AnTT.
- AnTT (`.antt`) grammar from upstream.
- Brackets, comments, auto-closing pairs (including `⦃ ⦄`, `⟦ ⟧`, `« »`) and snippets for both languages.
- Tested against all 8,002 `.rt` files in anthropics/rattle at its initial release.
