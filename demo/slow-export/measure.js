// Shows how long each step of the export takes.
import { getOrders } from './src/database.js';
import { toCsv } from './src/export.js';

const seconds = (from, to) => `${((to - from) / 1000).toFixed(2)} s`;

const start = performance.now();
const orders = await getOrders();
const loaded = performance.now();
toCsv(orders);
const end = performance.now();

console.log(`Export of ${orders.length.toLocaleString('en')} orders`);
console.log(`  Load orders from the database  ${seconds(start, loaded)}`);
console.log(`  Turn orders into CSV           ${seconds(loaded, end)}`);
console.log(`  Total                          ${seconds(start, end)}`);
