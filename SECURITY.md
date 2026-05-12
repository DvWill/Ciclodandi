# Security Policy

## Reportar Vulnerabilidades

Reporte vulnerabilidades diretamente ao mantenedor do projeto por um canal privado. Nao abra issue publica contendo exploit, token, senha, dados pessoais ou payload sensivel.

Inclua:

- Descricao objetiva do problema.
- Arquivo/rota afetada.
- Passos de reproducao seguros.
- Impacto esperado.
- Sugestao de correcao, se houver.

## Politica De Secrets

- Nunca commitar `.env`, tokens, senhas, chaves privadas ou credenciais de banco.
- Use `.env.example` apenas com placeholders.
- Gere senhas admin com `npm run security:hash-password` e salve o resultado em `ADMIN_PASSWORD_HASH`/`SELLER_PASSWORD_HASH`.
- Rotacione credenciais se um segredo tiver sido exposto em commit, log, print, deploy preview ou conversa.
- Restrinja chaves externas por dominio/IP quando o provedor permitir.

## Regras Para Contribuidores

- Rode `npm run security:check` antes de abrir PR.
- Valide toda entrada de body, params, query e headers em rotas novas.
- Use queries parametrizadas pelo cliente Neon; nao concatene SQL.
- Nao retorne `error.message` bruto para usuario em erro 500.
- Nao grave senha, token, header `Authorization` ou payload de pagamento em logs.
- Nao adicione `dangerouslySetInnerHTML`, `innerHTML` com dados do usuario ou HTML rico sem sanitizacao.
- Nao reabilite `Access-Control-Allow-Origin: *`.
- Nao use `ALLOW_LEGACY_ADMIN_TOKEN=1` em producao.

## Deploy Seguro

- `NODE_ENV=production` e debug desligado.
- HTTPS ativo.
- `SITE_ORIGIN` configurado com dominio publico.
- `ALLOWED_ORIGINS` restrito aos dominios da loja.
- HSTS, CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` e `Permissions-Policy` ativos.
- Secrets fortes e diferentes para admin e cliente.
- Banco com acesso restrito e backups revisados.
- `npm run security:check` passando no CI.

## Riscos Residuais Conhecidos

- As sessoes ainda usam Bearer token no navegador; XSS continua sendo risco relevante, mitigado por sanitizacao e CSP, mas uma migracao futura para cookies `HttpOnly`, `Secure`, `SameSite` reduziria o impacto.
- A CSP atual permite `'unsafe-inline'` por compatibilidade com handlers inline existentes. Remover handlers inline e adotar nonce/hash deve ser uma melhoria futura.
