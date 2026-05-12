import crypto from 'node:crypto';
import { getSql } from './db.js';
import { createCustomerSession, hashPassword, verifyPassword } from './customer-auth.js';
import {
  cleanString,
  createHttpError,
  normalizeEmail,
  normalizeIdentifier,
  normalizePhone,
  validatePasswordPolicy
} from './security.js';

function publicCustomer(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone || '',
    active: row.active !== false,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function getCustomerById(id) {
  const customerId = normalizeIdentifier(id, { field: 'id do cliente', max: 120 });
  const sql = getSql();
  const rows = await sql`
    SELECT id, name, email, phone, active, created_at, updated_at
    FROM customers
    WHERE id = ${customerId} AND active = true
    LIMIT 1
  `;
  return publicCustomer(rows[0]);
}

export async function listCustomers({ includeInactive = false } = {}) {
  const sql = getSql();
  const rows = includeInactive
    ? await sql`
        SELECT id, name, email, phone, active, created_at, updated_at
        FROM customers
        ORDER BY created_at DESC
      `
    : await sql`
        SELECT id, name, email, phone, active, created_at, updated_at
        FROM customers
        WHERE active = true
        ORDER BY created_at DESC
      `;
  return rows.map(publicCustomer);
}

export async function registerCustomer(input = {}) {
  const name = cleanString(input.name, { field: 'nome', min: 2, max: 120, required: true });
  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);
  const password = validatePasswordPolicy(input.password);

  const sql = getSql();
  const existing = await sql`SELECT id FROM customers WHERE email = ${email} LIMIT 1`;
  if (existing[0]) throw createHttpError(409, 'Ja existe uma conta com esse e-mail.');

  const id = `cliente-${crypto.randomUUID()}`;
  const rows = await sql`
    INSERT INTO customers (id, name, email, phone, password_hash)
    VALUES (${id}, ${name}, ${email}, ${phone}, ${hashPassword(password)})
    RETURNING id, name, email, phone, active, created_at, updated_at
  `;
  const customer = publicCustomer(rows[0]);
  return { customer, token: createCustomerSession(customer) };
}

export async function loginCustomer(input = {}) {
  const email = normalizeEmail(input.email);
  const password = String(input.password || '');
  const sql = getSql();
  const rows = await sql`
    SELECT *
    FROM customers
    WHERE email = ${email} AND active = true
    LIMIT 1
  `;
  const row = rows[0];
  if (!row || !verifyPassword(password, row.password_hash)) {
    throw createHttpError(401, 'E-mail ou senha invalidos.');
  }
  const customer = publicCustomer(row);
  return { customer, token: createCustomerSession(customer) };
}
