import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const skipExtensions = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
  '.mp4',
  '.webm',
  '.ogg'
]);

const skipFiles = new Set([
  'package-lock.json'
]);

const placeholderPattern = /troque|altere|example|placeholder|USER:PASSWORD|HOST|DBNAME|sua-chave|seu-dominio|SALT:HASH|TEST-ou-APP_USR/i;

const checks = [
  {
    name: 'private-key',
    pattern: /-----BEGIN (?:RSA |EC |OPENSSH |DSA |)?PRIVATE KEY-----/i
  },
  {
    name: 'google-api-key',
    pattern: /AIza[0-9A-Za-z_-]{35}/
  },
  {
    name: 'mercado-pago-token',
    pattern: /\b(?:APP_USR|TEST)-[0-9A-Za-z_-]{20,}\b/
  },
  {
    name: 'url-with-credentials',
    pattern: /https?:\/\/[^/\s:@]+:[^/\s@]+@/i
  },
  {
    name: 'sensitive-env-assignment',
    pattern: /^\s*[A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|API_KEY|ACCESS_TOKEN|PRIVATE_KEY)[A-Z0-9_]*\s*=\s*["']?([^"'\r\n]{24,})["']?/m,
    ignorePlaceholder: true
  }
];

function extension(file) {
  const index = file.lastIndexOf('.');
  return index >= 0 ? file.slice(index).toLowerCase() : '';
}

function trackedFiles() {
  const result = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' });
  if (result.status !== 0) {
    console.error(result.stderr || 'Nao foi possivel listar arquivos rastreados pelo git.');
    process.exit(result.status || 1);
  }
  return result.stdout.split('\0').filter(Boolean);
}

const findings = [];

for (const file of trackedFiles()) {
  if (skipFiles.has(file) || skipExtensions.has(extension(file))) continue;
  if (!fs.existsSync(file)) continue;

  const content = fs.readFileSync(file, 'utf8');
  for (const check of checks) {
    const match = content.match(check.pattern);
    if (!match) continue;
    const value = match[1] || match[0];
    if (check.ignorePlaceholder && placeholderPattern.test(value)) continue;
    findings.push(`${file}: ${check.name}`);
  }
}

if (findings.length) {
  console.error('Possiveis segredos encontrados:');
  findings.forEach((finding) => console.error(`- ${finding}`));
  process.exit(1);
}

console.log('Nenhum segredo obvio encontrado nos arquivos rastreados.');
