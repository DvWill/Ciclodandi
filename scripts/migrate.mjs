import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSql } from '../lib/db.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaPath = path.join(root, 'db', 'schema.sql');

function splitSqlStatements(sqlText) {
  const statements = [];
  let current = '';
  let quote = null;
  let dollarQuote = null;

  for (let i = 0; i < sqlText.length; i += 1) {
    const char = sqlText[i];
    const next = sqlText[i + 1];

    if (dollarQuote) {
      current += char;
      if (sqlText.startsWith(dollarQuote, i)) {
        current += dollarQuote.slice(1);
        i += dollarQuote.length - 1;
        dollarQuote = null;
      }
      continue;
    }

    if (quote) {
      current += char;
      if (char === quote && next === quote) {
        current += next;
        i += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '-' && next === '-') {
      while (i < sqlText.length && sqlText[i] !== '\n') {
        current += sqlText[i];
        i += 1;
      }
      if (i < sqlText.length) current += sqlText[i];
      continue;
    }

    if (char === "'" || char === '"') {
      quote = char;
      current += char;
      continue;
    }

    if (char === '$') {
      const match = sqlText.slice(i).match(/^\$[A-Za-z0-9_]*\$/);
      if (match) {
        dollarQuote = match[0];
        current += dollarQuote;
        i += dollarQuote.length - 1;
        continue;
      }
    }

    if (char === ';') {
      if (current.trim()) statements.push(current.trim());
      current = '';
      continue;
    }

    current += char;
  }

  if (current.trim()) statements.push(current.trim());
  return statements;
}

async function main() {
  const schema = await fs.readFile(schemaPath, 'utf8');
  const sql = getSql();
  const statements = splitSqlStatements(schema);

  for (const statement of statements) {
    await sql.query(statement);
  }

  console.log('Schema aplicado no Neon com sucesso.');
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
