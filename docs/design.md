# Design do perfil

Estilo minimalista inspirado no portfólio (breno-oliveira.vercel.app): superfícies planas,
linhas finas, rótulos em mono, títulos numerados e um único acento rosa.

| Uso | Cor |
| --- | --- |
| Fundo | `#13002A` (Space Grey) |
| Linhas e bordas | `#3A1E67` (Christalle) |
| Botão principal | `#D3197E` (Vivid Cerise) |
| Acento pontual | `#E65A98` (Tutuji Pink) |
| Detalhes azuis | `#38518E` (Chinese Blue), `#5491B3` (Vanity) |

## Como editar

- Conteúdo (textos, stack, projetos): `scripts/lib/content.mjs`
- Rodar `npm install && npm run build:assets` regenera README e SVGs estáticos.
- `npm run build:analytics` e `npm run build:wakatime` atualizam os cartões dinâmicos (também rodam via Actions).
- Originais anteriores: `docs/backup/2026-original/`.
