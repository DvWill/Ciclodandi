import { hashPassword } from '../lib/passwords.js';
import { validatePasswordPolicy } from '../lib/security.js';

const password = process.env.PASSWORD_TO_HASH || process.argv.slice(2).join(' ');

if (!password) {
  console.error('Informe a senha por PASSWORD_TO_HASH ou como argumento.');
  console.error('Exemplo PowerShell: $env:PASSWORD_TO_HASH="SenhaForte123"; npm run security:hash-password');
  process.exit(1);
}

try {
  validatePasswordPolicy(password, { minLength: 12, field: 'A senha administrativa' });
  console.log(hashPassword(password));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
