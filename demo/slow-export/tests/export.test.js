import assert from 'node:assert/strict';
import { test } from 'node:test';
import { toCsv } from '../src/export.js';

test('writes one line for each order', () => {
  const orders = [
    { id: 1, customer: 'Ana', totalCents: 1999, createdAt: new Date('2026-01-05T23:30:00Z') },
    { id: 2, customer: 'Ben', totalCents: 500, createdAt: new Date('2026-02-10T08:00:00Z') },
  ];
  assert.equal(toCsv(orders), 'id,customer,total,date\n1,Ana,19.99,5 Jan 2026\n2,Ben,5.00,10 Feb 2026');
});
