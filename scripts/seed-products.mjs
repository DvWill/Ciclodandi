import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { upsertProduct } from '../lib/products-repository.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const productsPath = path.join(root, 'data', 'products.json');

async function main() {
  const products = JSON.parse(await fs.readFile(productsPath, 'utf8'));

  for (const [index, product] of products.entries()) {
    const saved = await upsertProduct({
      ...product,
      position: product.position || index + 1,
      source: product.source || 'seed'
    });
    console.log(`OK ${saved.id} - ${saved.name}`);
  }

  console.log(`${products.length} produtos enviados para o Neon.`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
