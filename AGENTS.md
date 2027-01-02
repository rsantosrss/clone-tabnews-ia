# AGENTS.md

## Visão geral

Repositório **`clone-tabnews-ia`**, um clone do TabNews desenvolvido para o curso de I.A.

## Stack

- Next.js (App Router) com React em JavaScript (sem TypeScript)
- ESLint (`eslint-config-next` + `eslint-config-prettier`)
- Prettier

## Comandos

```bash
npm run dev           # next dev
npm run build         # next build
npm run start         # next start
npm run lint          # eslint (use a CLI do ESLint; next lint não existe no Next.js 16+)
npm run lint:fix      # eslint --fix
npm run format        # prettier --write .
npm run format:check  # prettier --check .
```

## Convenções

- Manter código em JavaScript (`.js`) seguindo a formatação do Prettier.
- Ao alterar código, validar com `npm run lint` e `npm run format:check`.
- Não editar arquivos em `.agents/` ao formatar ou refatorar código do projeto.
- Consultar a documentação oficial do Next.js instalada em `node_modules/next/dist/docs/` em caso de dúvidas sobre APIs ou configurações da versão instalada.
- Toda rota precisa de um teste E2E que acesse o servidor e o banco de dados reais (sem mocks).
