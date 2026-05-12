# SECURITY_AUDIT.md

Auditoria inicial de seguranca da aplicacao Ciclodandi.

Data: 2026-05-12
Escopo analisado: codigo local em `c:\Users\Will\Desktop\CICLODAND`
Modo: leitura e inventario inicial antes de aplicar correcoes

## 1. Resumo da arquitetura

A aplicacao e uma loja virtual estatica com paginas HTML/CSS/JS e APIs serverless em Node.js, preparada para Vercel.

- Front-end: `index.html`, `pages/produto.html`, `pages/admin.html`, `assets/js/ciclodandi-shop.js`, `assets/js/theme-toggle.js`.
- Back-end/API: funcoes em `api/`, com handlers para produtos, clientes, login admin, reviews Google, pagamentos Mercado Pago e health check.
- Banco de dados: Postgres/Neon via `@neondatabase/serverless`, configurado por `DATABASE_URL`.
- Autenticacao admin: login em `api/admin/login.js`, sessao HMAC propria em `lib/admin-auth.js`, enviada como Bearer token pelo painel.
- Autenticacao cliente: cadastro/login em `api/customers.js`, senha com scrypt em `lib/customer-auth.js`, sessao HMAC propria armazenada no navegador.
- Infra/configuracao: `vercel.json`, `.env.example`, `.gitignore`, scripts Node em `scripts/`.
- Dependencias: `@neondatabase/serverless` e `dotenv`.

## 2. Superficie de ataque

Rotas/API identificadas:

- `GET /api/health`: verifica conexao com banco.
- `GET /api/products`: lista produtos ativos.
- `GET /api/products?id=...`: carrega produto individual.
- `POST /api/products`: cria/atualiza produto; exige admin ou seller.
- `PUT /api/products`: atualiza produto; exige admin.
- `DELETE /api/products?id=...`: remove produto; exige admin.
- `POST /api/customers`: registra ou autentica cliente.
- `GET /api/customers`: retorna cliente autenticado por Bearer token.
- `GET /api/customers?admin=1`: lista clientes; exige admin completo.
- `POST /api/admin/login`: login de admin/seller.
- `GET /api/google-reviews`: busca reviews do Google; exige admin completo.
- `POST /api/mercado-pago/preference`: cria preferencia de pagamento.

Entradas relevantes:

- Body JSON de login, cadastro, produtos e checkout.
- Query string `id`, `includeInactive`, `admin`, `placeId`, `placeUrl`.
- Headers `Authorization`, `X-Admin-Token`, `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto`.
- HTML rico de `descriptionHtml`.
- Midias de produto como URL, blob/data URL ou caminho em assets.
- Variaveis de ambiente.

## 3. Ativos principais

- Contas de clientes.
- Senhas de clientes.
- Sessao de clientes.
- Dados pessoais: nome, email e telefone.
- Contas admin/seller.
- Sessao administrativa.
- Token administrativo legado (`ADMIN_TOKEN`).
- Banco de dados Postgres/Neon.
- Catalogo de produtos, estoque, SKU e precos.
- Chaves de API: Mercado Pago e Google Places.
- Painel administrativo.
- Preferencias de pagamento Mercado Pago.

## 4. Pontos criticos preliminares

| ID | Nome | Severidade | Arquivos afetados | Status |
| --- | --- | --- | --- | --- |
| GSD-001 | Credenciais admin/seller com fallback padrao em codigo | Critica | `lib/admin-auth.js`, `assets/js/ciclodandi-shop.js` | Corrigido |
| GSD-002 | CORS aberto para todas as origens nas APIs | Alta | `lib/http.js` | Corrigido |
| GSD-003 | Login admin/cliente sem rate limit ou bloqueio de tentativa | Alta | `api/admin/login.js`, `api/customers.js`, `lib/rate-limit.js` | Corrigido |
| GSD-004 | Token admin legado aceito diretamente como credencial de API | Alta | `lib/http.js`, `lib/admin-auth.js` | Corrigido |
| GSD-005 | Segredo de sessao de cliente possui fallback previsivel | Alta | `lib/customer-auth.js` | Corrigido |
| GSD-006 | HTML rico e midias de produtos dependem de sanitizacao no cliente | Alta | `lib/products-repository.js`, `lib/security.js`, `api/products.js` | Corrigido |
| GSD-007 | Body JSON sem limite explicito e sem validacao centralizada | Media | `lib/http.js`, `lib/security.js`, `lib/*-repository.js` | Corrigido |
| GSD-008 | Erros internos retornados ao usuario | Media | `api/products.js`, `api/customers.js`, `api/health.js`, `api/mercado-pago/preference.js`, `scripts/local-server.mjs` | Corrigido |
| GSD-009 | Headers de seguranca ausentes na configuracao Vercel/local | Media | `vercel.json`, `scripts/local-server.mjs`, `lib/http.js` | Corrigido |
| GSD-010 | Sessoes em `localStorage` elevam impacto de XSS | Media | `pages/admin.html`, `assets/js/ciclodandi-shop.js` | Mitigado / risco residual |
| GSD-011 | Checkout usa origem derivada de headers de request | Media | `api/mercado-pago/preference.js`, `.env.example` | Corrigido |
| GSD-012 | Politica de senha de cliente fraca | Baixa | `lib/customers-repository.js`, `assets/js/ciclodandi-shop.js` | Corrigido |

## 5. Premissas assumidas

- A aplicacao deve continuar funcionando em Vercel e localmente por `npm run dev`.
- O banco esperado e Neon/Postgres.
- O painel admin deve preservar os papeis `admin` e `seller`.
- O fluxo de pagamento Mercado Pago e publico, mas deve aceitar apenas produtos reais do catalogo.
- Nao foram copiados nem documentados valores reais de `.env`; apenas nomes de variaveis e estado geral foram verificados.
- O arquivo `.env` esta ignorado por `.gitignore`; `git ls-files .env` nao retornou arquivo rastreado.
- A worktree ja estava com varias alteracoes antes da auditoria; essas alteracoes nao foram revertidas.

## 6. Arquivos analisados

- `package.json`
- `package-lock.json`
- `vercel.json`
- `.gitignore`
- `.env.example`
- `db/schema.sql`
- `lib/db.js`
- `lib/http.js`
- `lib/admin-auth.js`
- `lib/customer-auth.js`
- `lib/customers-repository.js`
- `lib/passwords.js`
- `lib/products-repository.js`
- `lib/rate-limit.js`
- `lib/security.js`
- `api/products.js`
- `api/customers.js`
- `api/admin/login.js`
- `api/mercado-pago/preference.js`
- `api/google-reviews.js`
- `api/health.js`
- `scripts/local-server.mjs`
- `scripts/migrate.mjs`
- `scripts/hash-password.mjs`
- `scripts/scan-secrets.mjs`
- `scripts/seed-products.mjs`
- `scripts/verify-build.mjs`
- `tests/security.test.mjs`
- `assets/js/ciclodandi-shop.js`
- `assets/js/theme-toggle.js`
- `index.html`
- `pages/produto.html`
- `pages/admin.html`
- `SECURITY.md`
- `.github/workflows/security.yml`

## 7. Evidencias iniciais

- `npm audit --json` nao encontrou vulnerabilidades conhecidas nas dependencias instaladas.
- `.gitignore` ignora `.env` e `.env.*`, mantendo excecao apenas para `.env.example`.
- `.env.example` nao contem segredos reais aparentes, mas ainda precisa listar todas as variaveis obrigatorias, incluindo Mercado Pago.
- O codigo aceita `Access-Control-Allow-Origin: *` em `lib/http.js`.
- `lib/admin-auth.js` usa fallbacks `admin123` e `vendedor123` se variaveis nao forem configuradas.
- `assets/js/ciclodandi-shop.js` contem credencial administrativa legada publica (`admin123`) para fluxo local/localStorage.
- `lib/customer-auth.js` usa segredo local previsivel quando variaveis nao existem.
- `getBody` em `lib/http.js` faz parse de JSON sem limite proprio e sem resposta padronizada para JSON invalido.
- As queries Postgres usam template tag parametrizada do Neon; nao foi visto SQL concatenado diretamente em rotas de produto/cliente.

## 8. Proximas acoes planejadas

1. Corrigir credenciais e segredos inseguros sem remover funcionalidade.
2. Restringir CORS por variaveis de ambiente e ajustar headers de seguranca.
3. Adicionar validacao centralizada de body, query e parametros.
4. Sanitizar HTML rico e midias tambem no servidor.
5. Padronizar erros sem expor detalhes internos.
6. Adicionar protecao basica contra brute force em login/cadastro sensivel.
7. Atualizar `.env.example`, `SECURITY.md`, `README.md` e scripts de verificacao.
8. Criar testes de seguranca cobrindo as correcoes.

## 9. Correcoes aplicadas

- Autenticacao admin: removidos fallbacks `admin123`/`vendedor123`; adicionada exigencia de segredo forte em `ADMIN_TOKEN`; adicionada compatibilidade com `ADMIN_PASSWORD_HASH`/`SELLER_PASSWORD_HASH` usando scrypt.
- Autenticacao cliente: removido fallback previsivel de `CUSTOMER_SESSION_SECRET`; reduzido TTL padrao para 7 dias; hashes novos usam formato `scrypt:v1`.
- Autorizacao admin: `ADMIN_TOKEN` deixou de ser aceito como chave direta por padrao; so funciona com `ALLOW_LEGACY_ADMIN_TOKEN=1` para migracao.
- Rate limit: adicionado controle best-effort em memoria para login admin, login/cadastro de clientes e checkout.
- CORS: removido wildcard; origens agora dependem de `ALLOWED_ORIGINS`, `SITE_ORIGIN` e origem local em desenvolvimento.
- Headers: adicionados `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS em producao e CSP na Vercel/local.
- Validacao: body JSON com limite explicito; validacao de produto, cliente, checkout, midia, IDs, numeros, email e telefone.
- XSS: HTML rico de produto sanitizado no servidor; midias aceitam apenas assets/caminhos publicos, HTTP(S) ou data URLs de MIME permitido e tamanho limitado.
- Erros: respostas 500 deixam de expor detalhes internos em rotas criticas.
- Checkout: URLs de retorno passam a usar `SITE_ORIGIN`/origem confiavel; `external_reference` agora usa UUID.
- Operacionalizacao: adicionados `npm test`, `npm run audit`, `npm run security:secrets`, `npm run security:hash-password`, `npm run security:check` e workflow GitHub Actions.

## 10. Evidencias de teste

- `npm run check`: passou.
- `npm test`: 8 testes passaram.
- `npm run audit`: 0 vulnerabilidades encontradas.
- `npm run security:secrets`: passou, nenhum segredo obvio encontrado nos arquivos rastreados.
- `npm run security:check`: passou.
- Dev server local: `http://localhost:3000` respondeu 200; home com CSP; `/api/products` com `Cache-Control: no-store`; origem CORS nao autorizada nao recebeu `Access-Control-Allow-Origin`.

Testes criados em `tests/security.test.mjs` cobrem:

- CORS restrito.
- Bloqueio do uso direto de `ADMIN_TOKEN`.
- Sessao admin assinada.
- Segredo obrigatorio para sessao de cliente.
- Hash/verify de senha scrypt.
- Sanitizacao de HTML rico.
- Rejeicao de midia insegura.
- Limite de body JSON.

## 11. Riscos residuais

- Sessoes de cliente ainda ficam em storage do navegador. O risco foi reduzido por sanitizacao/CSP, mas a evolucao recomendada e migrar para cookie `HttpOnly`, `Secure`, `SameSite=Lax/Strict`.
- A CSP ainda permite `'unsafe-inline'` por causa de handlers inline e scripts inline existentes. Recomenda-se remover handlers inline e usar nonce/hash em uma etapa futura.
- Rate limit em memoria e best-effort em ambiente serverless. Para protecao forte em producao, usar Redis/Upstash/Vercel Firewall/WAF ou rate limit persistente.
- Upload de midia ainda e baseado em Data URL no painel; o ideal futuro e criar upload server-side com storage privado/publicacao controlada.
