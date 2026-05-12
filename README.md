# Ciclodandi Store

Loja estatica com APIs serverless para Vercel, catalogo em PostgreSQL/Neon, painel administrativo, contas de clientes, reviews Google e checkout Mercado Pago.

## Rodar Localmente

```bash
npm install
cp .env.example .env
npm run db:setup
npm run dev
```

Abra `http://localhost:3000`.

## Variaveis De Ambiente

Use `.env.example` como contrato. Nao coloque valores reais em arquivos versionados.

Obrigatorias para producao:

- `DATABASE_URL`
- `SITE_ORIGIN`
- `ALLOWED_ORIGINS`
- `ADMIN_TOKEN`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD_HASH` ou `ADMIN_PASSWORD`
- `CUSTOMER_SESSION_SECRET`

Para gerar hash de senha administrativa:

```powershell
$env:PASSWORD_TO_HASH="SenhaForte12345"; npm run security:hash-password
```

Prefira `ADMIN_PASSWORD_HASH` e `SELLER_PASSWORD_HASH`. Use `ADMIN_PASSWORD`/`SELLER_PASSWORD` apenas como transicao, com 12 ou mais caracteres, letras e numeros.

## Comandos

```bash
npm run dev
npm run check
npm test
npm run audit
npm run security:secrets
npm run security:check
npm run db:migrate
npm run db:seed
```

## Deploy Na Vercel

1. Configure as variaveis em `Project Settings > Environment Variables`.
2. Defina `SITE_ORIGIN` com o dominio HTTPS publico.
3. Defina `ALLOWED_ORIGINS` apenas com dominios confiaveis.
4. Rode `npm run security:check`.
5. Faça deploy.

## APIs

Publicas:

- `GET /api/health`
- `GET /api/products`
- `GET /api/products?id=ID`
- `POST /api/customers`
- `GET /api/customers`
- `POST /api/shipping`
- `POST /api/mercado-pago/preference`

Administrativas:

- `POST /api/admin/login`
- `POST /api/products`
- `PUT /api/products`
- `DELETE /api/products?id=ID`
- `GET /api/customers?admin=1`
- `GET /api/google-reviews`

O painel usa `Authorization: Bearer <sessao-assinada>`. O uso direto de `ADMIN_TOKEN` como chave de API fica desabilitado por padrao; `ALLOW_LEGACY_ADMIN_TOKEN=1` existe apenas para migracao temporaria.

## Checklist Antes De Producao

- HTTPS ativo.
- `SITE_ORIGIN` e `ALLOWED_ORIGINS` sem wildcard.
- `ADMIN_TOKEN` e `CUSTOMER_SESSION_SECRET` com 32+ caracteres aleatorios.
- Senhas admin/seller configuradas por hash.
- `ALLOW_LEGACY_ADMIN_TOKEN=0`.
- `MERCADO_PAGO_ACCESS_TOKEN` real somente no ambiente da Vercel.
- `GOOGLE_PLACES_API_KEY` restrita no Google Cloud.
- `npm run security:check` passando.
- Logs sem senha, token ou payload sensivel.
- Backups do banco e controle de acesso do Neon revisados.

## Estrutura

```text
api/                  APIs serverless
assets/               CSS, JS, imagens e videos
data/products.json    Catalogo seed local
db/schema.sql         Schema Postgres
lib/                  Repositorios e helpers de seguranca
pages/                Paginas HTML
scripts/              Dev, migracao, auditoria e utilitarios
tests/                Testes de seguranca/regressao
```

## Seguranca

Leia `SECURITY.md` e `SECURITY_AUDIT.md` antes de alterar autenticacao, autorizacao, checkout, dados de cliente ou painel administrativo.
