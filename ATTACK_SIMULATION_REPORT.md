# Relatorio de Simulacao de Ataque Controlado

Data: 2026-05-12
Escopo: projeto local `CICLODAND`
Modo: simulacao ofensiva autorizada, sem ataques externos, sem brute force real e sem alteracao destrutiva de dados.

## 1. Resumo executivo

Nao foram encontrados achados criticos exploraveis diretamente nas rotas protegidas durante os testes controlados. Os controles de token ausente, token adulterado, token expirado, CORS restrito, queries parametrizadas e sanitizacao basica de HTML estao funcionando.

Riscos mais relevantes encontrados:

- Sessao administrativa Bearer e reutilizavel ate expirar e nao possui revogacao server-side; logout remove apenas o token do navegador.
- Token de cliente ainda e salvo em `localStorage`, aumentando impacto de qualquer XSS.
- CSP ainda permite `'unsafe-inline'`, necessario pelo estado atual do front-end, mas reduz a protecao real contra XSS.
- `GET /api/products?id=...` retorna o objeto completo do produto, diferente da listagem publica sanitizada.
- Rate limit e em memoria; em serverless/multiplas instancias pode ser contornado por reinicio/escala.
- Upload administrativo usa Data URL em JSON/DB, sem storage dedicado, antivirus, processamento ou quarentena.

## 2. Superficie de ataque

Rotas analisadas:

- `POST /api/admin/login`
- `GET/POST/PUT/DELETE /api/products`
- `POST/GET /api/customers`
- `POST /api/mercado-pago/preference`
- `GET /api/google-reviews`
- `GET /api/health`

Entradas analisadas:

- Headers `Authorization`, `X-Admin-Token`, `Origin`, `Content-Type`.
- Body JSON de login, cadastro, produtos e checkout.
- Query params `id`, `includeInactive`, `admin`, `placeId`, `placeUrl`.
- HTML rico `descriptionHtml`.
- Midias de produto via asset path, HTTP(S) e Data URL.
- Sessao admin em `sessionStorage`.
- Sessao cliente em `localStorage`.
- Configuracao `.env`, Vercel headers, CSP e CORS.

Comandos/testes executados:

- `npm audit --audit-level=moderate`: 0 vulnerabilidades.
- `npm run security:secrets`: nenhum segredo obvio encontrado.
- Token adulterado cliente: `GET /api/customers` retornou 401.
- Token ausente admin: `POST /api/products` retornou 401.
- Token adulterado admin: `POST /api/products` retornou 403.
- Origem CORS nao autorizada: sem `Access-Control-Allow-Origin`.
- Token admin assinado reutilizado localmente: valido em duas verificacoes ate expirar.
- Token admin expirado localmente: invalido apos expirar.
- Sanitizacao HTML: removeu `<script>` e `javascript:`; Data URL de imagem foi aceita.

## 3. Vulnerabilidades encontradas

| ID | Ataque | Severidade | Arquivo/Rota | Impacto | Status |
| --- | --- | --- | --- | --- | --- |
| ATK-001 | Reutilizacao de token e logout sem revogacao server-side | Alta | `lib/admin-auth.js`, `pages/admin.html` | Token admin roubado continua valido ate expirar | Aberto |
| ATK-002 | Token de cliente em `localStorage` | Alta | `assets/js/ciclodandi-shop.js` | XSS pode capturar sessao de cliente | Aberto |
| ATK-003 | CSP permissiva com `'unsafe-inline'` | Media | `vercel.json`, `scripts/local-server.mjs`, HTML/JS inline | XSS tem menor barreira de execucao | Aberto |
| ATK-004 | Detalhe publico de produto retorna objeto completo | Media | `GET /api/products?id=...` | Exposicao de campos e Data URLs no detalhe publico | Aberto |
| ATK-005 | Rate limit em memoria | Media | `lib/rate-limit.js`, rotas de login/checkout | Brute force conceitual pode contornar em escala/serverless | Aberto |
| ATK-006 | Upload administrativo como Data URL no banco | Media | `pages/admin.html`, `lib/security.js`, `lib/products-repository.js` | DB bloat, abuso de armazenamento e exposicao de midia inline | Aberto |
| ATK-007 | Endpoint de health publico revela estado do banco | Baixa | `GET /api/health` | Enumeracao de ambiente/estado operacional | Aberto |
| ATK-008 | Codigo legado morto de auth local permanece no bundle | Baixa | `assets/js/ciclodandi-shop.js` | Risco de regressao futura e confusao de manutencao | Aberto |
| ATK-009 | Possivel enumeracao temporal de e-mail admin | Baixa | `lib/admin-auth.js`, `POST /api/admin/login` | Diferenca de tempo pode sugerir e-mails validos | Aberto |
| ATK-010 | Criacao publica de preferencia de checkout | Baixa | `POST /api/mercado-pago/preference` | Abuso de quota/ruido operacional se token estiver configurado | Aberto |

## 4. Detalhamento tecnico

### ATK-001 - Reutilizacao de token e logout sem revogacao server-side

- Categoria: autenticacao/sessao.
- Severidade: Alta.
- Onde: `lib/admin-auth.js:92-130`, `pages/admin.html:1598-1600`.
- Problema: a sessao admin e um token HMAC stateless com `exp`, mas sem `jti`, tabela de sessoes, denylist, rotacao ou versao de credenciais. O logout limpa `sessionStorage`/`localStorage`, mas nao invalida tokens ja emitidos.
- Exploracao autorizada: obter um token admin em ambiente de teste e reutiliza-lo antes do `exp`; a simulacao local confirmou `reuse_first=true` e `reuse_second=true`.
- Impacto: se um token admin for capturado por XSS, extensao maliciosa, log ou maquina comprometida, ele permite chamadas administrativas ate expirar.
- Evidencia: `createAdminSession` retorna token assinado sem identificador revogavel; `getAdminSessionPayload` valida apenas assinatura e expiracao.
- Prioridade: corrigir imediatamente.
- Recomendacao: armazenar sessoes server-side com `jti`, revogar no logout, rotacionar token em acoes sensiveis, reduzir TTL e considerar cookie `HttpOnly`, `Secure`, `SameSite`.

### ATK-002 - Token de cliente em localStorage

- Categoria: autenticacao/XSS.
- Severidade: Alta.
- Onde: `assets/js/ciclodandi-shop.js:526-533`.
- Problema: `setCustomerApiSession` grava `token` de cliente em `localStorage`.
- Exploracao autorizada: qualquer XSS no dominio poderia ler `localStorage` e reutilizar o Bearer token em `/api/customers`.
- Impacto: sequestro de sessao de cliente, acesso a nome/e-mail/telefone e abuso de conta enquanto o token estiver valido.
- Evidencia: `writeJson(CUSTOMER_SESSION_TOKEN_KEY, { token: session.token, ... })`.
- Prioridade: corrigir imediatamente.
- Recomendacao: migrar sessao para cookie `HttpOnly`, `Secure`, `SameSite=Lax/Strict`; reduzir TTL; adicionar revogacao.

### ATK-003 - CSP permissiva com unsafe-inline

- Categoria: XSS/configuracao.
- Severidade: Media.
- Onde: `vercel.json:35-36`, `scripts/local-server.mjs:75-84`, uso de `innerHTML`/handlers inline em `index.html`, `pages/produto.html`, `pages/admin.html`.
- Problema: a CSP permite `script-src 'unsafe-inline'` e `style-src 'unsafe-inline'`. Isso enfraquece a protecao contra XSS caso algum escape/sanitizacao falhe.
- Exploracao autorizada: inserir HTML/script em um ponto vulneravel futuro; com `'unsafe-inline'`, o navegador teria menos bloqueios para executar scripts inline.
- Impacto: roubo de sessoes, alteracao de carrinho, chamadas admin se token estiver no navegador.
- Evidencia: CSP com `'unsafe-inline'` e varios pontos de `innerHTML`.
- Prioridade: curto prazo.
- Recomendacao: remover handlers inline, substituir `innerHTML` por DOM APIs quando possivel, usar nonce/hash CSP e mover scripts inline para arquivos versionados.

### ATK-004 - Detalhe publico de produto retorna objeto completo

- Categoria: API/exposicao excessiva.
- Severidade: Media.
- Onde: `api/products.js:83-88`.
- Problema: `GET /api/products` usa `publicProductSummary`, mas `GET /api/products?id=...` retorna `{ product }` completo.
- Exploracao autorizada: consultar `/api/products?id=<id ativo>` e comparar com listagem publica. Detalhe pode conter `descriptionHtml`, `specs`, `features`, `source`, timestamps e Data URLs.
- Impacto: exposicao desnecessaria de dados internos do catalogo e midias inline grandes, alem de inconsistencias entre listagem e detalhe.
- Evidencia: linha 87 retorna `product` diretamente.
- Prioridade: curto prazo.
- Recomendacao: criar `publicProductDetail`, remover campos internos e aplicar `publicMedia`/`publicAsset` tambem no detalhe.

### ATK-005 - Rate limit em memoria

- Categoria: autenticacao/API.
- Severidade: Media.
- Onde: `lib/rate-limit.js:3-31`, `api/admin/login.js:17-22`, `api/customers.js:23-33`.
- Problema: buckets ficam em `Map()` local ao processo. Em serverless, cold start, escala horizontal ou multiplas regioes podem resetar/fragmentar contadores.
- Exploracao autorizada: alternar instancias, reiniciar processo local ou distribuir tentativas para reduzir efetividade do limite.
- Impacto: brute force conceitual contra login admin/cliente e abuso de checkout.
- Evidencia: `const buckets = new Map()`.
- Prioridade: curto prazo.
- Recomendacao: usar Redis/Upstash/Vercel KV/WAF com chave por IP+conta, lockout progressivo e alertas.

### ATK-006 - Upload administrativo como Data URL no banco

- Categoria: upload/armazenamento.
- Severidade: Media.
- Onde: `pages/admin.html:2454`, `lib/security.js:258-269`, `lib/products-repository.js:121-190`.
- Problema: arquivos do painel sao lidos por `FileReader` e enviados como Data URL dentro do JSON; o servidor aceita `data:image/*` e `data:video/*` permitidos ate o limite configurado.
- Exploracao autorizada: enviar midias grandes dentro do limite ou muitos produtos com Data URLs para inflar banco/trafego. A simulacao local confirmou `dataUrlAccepted=true`.
- Impacto: consumo de banco, lentidao, custo e dificuldade de auditoria/remoção de arquivos.
- Evidencia: `normalizeDataUrl` permite Data URL de imagem/video e remove espacos; nao ha storage/quarentena.
- Prioridade: curto prazo.
- Recomendacao: mover upload para storage dedicado, gerar nomes aleatorios, validar MIME por assinatura, limitar dimensoes/duracao, processar imagem/video e armazenar URL publica controlada.

### ATK-007 - Health publico revela estado do banco

- Categoria: informacao/configuracao.
- Severidade: Baixa.
- Onde: `api/health.js:15-29`.
- Problema: endpoint publico informa se `DATABASE_URL` existe e se o banco respondeu, incluindo timestamp.
- Exploracao autorizada: acessar `/api/health` sem autenticacao para mapear estado operacional.
- Impacto: ajuda reconhecimento; baixo impacto isolado.
- Evidencia: retorna `database: connected|missing|error`.
- Prioridade: melhoria recomendada.
- Recomendacao: retornar apenas status generico publicamente ou proteger detalhes por admin.

### ATK-008 - Codigo legado morto de auth local permanece no bundle

- Categoria: configuracao/manutencao segura.
- Severidade: Baixa.
- Onde: `assets/js/ciclodandi-shop.js:604-616`, `assets/js/ciclodandi-shop.js:1153-1161`.
- Problema: fluxos antigos de login local e cliente com senha em storage ainda permanecem apos `throw`, portanto estao inalcançaveis hoje, mas continuam no bundle.
- Exploracao autorizada: nao exploravel no estado atual sem alterar codigo, mas cria risco de regressao se alguem remover o `throw`.
- Impacto: retorno acidental de credenciais locais ou senha em localStorage em mudanca futura.
- Evidencia: codigo apos `throw new Error(...)`.
- Prioridade: melhoria recomendada.
- Recomendacao: remover codigo morto e funcoes exportadas legadas.

### ATK-009 - Possivel enumeracao temporal de e-mail admin

- Categoria: autenticacao/enumeracao.
- Severidade: Baixa.
- Onde: `lib/admin-auth.js:67-76`.
- Problema: a verificacao de senha scrypt/hash so ocorre quando o e-mail bate. Em medicoes finas, logins com e-mail valido podem ser mais lentos que e-mails invalidos.
- Exploracao autorizada: comparar tempos de resposta em ambiente isolado, sem brute force real.
- Impacto: descoberta de e-mail admin/seller, facilitando phishing ou ataque de senha.
- Evidencia: uso de `&&` com short-circuit entre comparacao de e-mail e verificacao de senha.
- Prioridade: melhoria recomendada.
- Recomendacao: executar verificacao de senha com hash dummy mesmo para e-mails invalidos e normalizar tempo de resposta.

### ATK-010 - Criacao publica de preferencia de checkout

- Categoria: API/regras de negocio.
- Severidade: Baixa.
- Onde: `api/mercado-pago/preference.js:127-157`.
- Problema: endpoint publico cria preferencia no Mercado Pago para itens reais sem exigir cliente autenticado, captcha ou confirmacao de intencao alem do rate limit local.
- Exploracao autorizada: em ambiente de teste, acionar muitas criacoes de preferencia validas sem concluir pagamento. Nao foi executado contra Mercado Pago por regra de nao atacar servicos externos.
- Impacto: ruido operacional, consumo de quota e eventos/falsos carrinhos.
- Evidencia: endpoint aceita body publico, valida catalogo e chama API externa.
- Prioridade: melhoria recomendada.
- Recomendacao: exigir sessao/captcha/turnstile para alta frequencia, rate limit persistente e monitoramento por IP/e-mail.

## 5. Prioridade de correcao

Corrigir imediatamente:

- ATK-001: revogacao server-side de sessao admin.
- ATK-002: remover token de cliente do `localStorage`.

Corrigir em curto prazo:

- ATK-003: CSP sem `'unsafe-inline'`.
- ATK-004: resposta publica reduzida para detalhe de produto.
- ATK-005: rate limit persistente.
- ATK-006: upload com storage dedicado e validacao por assinatura.

Melhorias recomendadas:

- ATK-007: reduzir detalhe do health publico.
- ATK-008: remover codigo legado morto.
- ATK-009: hash dummy para login admin.
- ATK-010: controle anti-abuso no checkout publico.

## 6. Checklist de seguranca ofensiva

- [x] Autenticacao
- [x] Autorizacao
- [x] Injection
- [x] XSS
- [x] CSRF
- [x] Upload
- [x] API
- [x] Banco de dados
- [x] Secrets
- [x] Dependencias
- [x] Regras de negocio

Observacoes:

- SQL Injection: nao foi encontrado SQL concatenado nas rotas analisadas; uso de template tag Neon parametrizada.
- Command Injection: nao foi encontrado uso de comando do sistema com input do usuario.
- CSRF: rotas sensiveis usam Bearer/header, nao cookies; CSRF classico nao foi identificado como exploravel no estado atual.
- Manipulacao de preco: checkout busca preco no catalogo server-side e limita quantidade.
- Token adulterado/ausente: controles retornaram 401/403 nos testes locais.
