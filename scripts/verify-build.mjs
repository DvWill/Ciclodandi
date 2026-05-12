import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';

const jsFiles = [
  'assets/js/ciclodandi-shop.js',
  'assets/js/theme-toggle.js',
  'api/google-reviews.js',
  'api/health.js',
  'api/mercado-pago/preference.js',
  'api/admin/login.js',
  'api/customers.js',
  'api/products.js',
  'api/shipping.js',
  'lib/admin-auth.js',
  'lib/customer-auth.js',
  'lib/customers-repository.js',
  'lib/db.js',
  'lib/http.js',
  'lib/passwords.js',
  'lib/products-repository.js',
  'lib/rate-limit.js',
  'lib/security.js',
  'lib/shipping.js',
  'scripts/hash-password.mjs',
  'scripts/local-server.mjs',
  'scripts/migrate.mjs',
  'scripts/scan-secrets.mjs',
  'scripts/seed-products.mjs'
];

const htmlFiles = [
  'index.html',
  'pages/produto.html',
  'pages/admin.html'
];

for (const file of jsFiles) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout);
    process.exit(result.status || 1);
  }
  console.log(`${file}: OK`);
}

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const scripts = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
  scripts.forEach((match, index) => {
    new vm.Script(match[1], { filename: `${file}#inline-${index + 1}` });
  });
  console.log(`${file}: ${scripts.length} inline script(s) OK`);
}
