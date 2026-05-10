# Security Report

Data: 2026-05-10

## Achados

1. **Médio** — CSV Injection possível em export antes do hardening.
   - Correção aplicada: neutralização de prefixos `= + - @` em `script.js`.
2. **Baixo** — risco de exaustão local por payload gigante.
   - Correção aplicada: limite de tamanho em input e upload.
3. **Baixo** — ausência de backend reduz superfície de ataque remota.

## Status

- Crítico: 0
- Alto: 0
- Médio: 1 corrigido
- Baixo: 1 corrigido

## Recomendação

Revisar dependências periodicamente e manter cobertura de testes para vetores de parsing.
