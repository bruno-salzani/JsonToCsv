# Performance Report

Data: 2026-05-10

## Diagnóstico

- App estático e leve, sem bundle complexo.
- Pontos de custo: parsing síncrono e renderização de anúncios.

## Melhorias aplicadas

- Debounce na auto-conversão.
- Limites de tamanho para evitar travamentos extremos.
- Slots de anúncio com espaço reservado para reduzir CLS.

## Ações recomendadas futuras

- Medição Lighthouse contínua em CI.
- Web Worker para datasets muito grandes.
