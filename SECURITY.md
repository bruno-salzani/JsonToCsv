# Security Policy

## Reporte de vulnerabilidades

Relate de forma privada para os mantenedores antes da divulgação pública.

## Escopo de segurança

- Conversão local no navegador
- Sanitização de CSV exportado
- Validação de entradas e limites de processamento
- Revisão contínua de dependências

## Boas práticas adotadas

- Sem uso de `innerHTML` com input do usuário
- Mensagens de status via `textContent`
- Testes para vetores críticos (CSV Injection)
