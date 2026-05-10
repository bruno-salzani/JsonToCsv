# DataConverter

Conversor web local para **JSON → CSV** (compatível com Excel) e **CSV → JSON**, com foco em UX, segurança e qualidade.

## Funcionalidades

- Conversão JSON ↔ CSV no navegador
- Upload de `.json` e `.csv`
- Download dos artefatos convertidos
- Cópia para área de transferência
- Delimitador automático/manual (`,`, `;`, `tab`)
- Auto-conversão opcional
- Integração com Google AdSense (slots responsivos)

## Segurança

- Processamento local (sem envio para servidor)
- Mitigação de CSV Injection na exportação
- Validação de entrada e mensagens de erro controladas

## Requisitos

- Node.js 20+
- npm 10+

## Instalação

```bash
npm install
```

## Desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:4317`.

## Qualidade

```bash
npm run lint
npm run format:check
npm run test
npm run test:smoke
npm run test:e2e
npm run test:coverage
```

## Publicação

Projeto estático, publicável em GitHub Pages/Netlify/Vercel (modo static).

## Estrutura

- `index.html` interface principal
- `styles.css` estilos
- `script.js` lógica de conversão
- `tests/` testes unitários, integração, smoke e E2E
- `docs/` auditorias e checklists

## Licença

MIT (arquivo [LICENSE](LICENSE)).
