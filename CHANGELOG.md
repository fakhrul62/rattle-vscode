# Changelog

## 0.1.0

- First release.
- Rattle (`.rt`) grammar: keywords from the compiler's lexer, attributes, raw strings, lifetimes, named impls, `&pin mut`, `asm fn`.
- Contract clauses (`requires`, `ensures`, `requires*`, `ensures io`, `always io`, `total_if`, `panics_only_if`, `canceled`, `spec`, `borrowed`), `ghost` blocks, fields and members, and `prove!` are highlighted as AnTT.
- AnTT (`.antt`) grammar from upstream.
- Brackets, comments, auto-closing pairs (including `⦃ ⦄`, `⟦ ⟧`, `« »`) and snippets for both languages.
- Tested against all 8,002 `.rt` files in anthropics/rattle at its initial release.
