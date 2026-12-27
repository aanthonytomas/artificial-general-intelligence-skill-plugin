// Stands in for a real database, so the demo needs no setup.
// The pause is about as long as a query without an index would take.
const QUERY_MS = 400;

export async function getOrders(count = 60_000) {
  await new Promise((done) => setTimeout(done, QUERY_MS));
  const start = Date.UTC(2026, 0, 1);
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    customer: `Customer ${(index % 500) + 1}`,
    totalCents: 1_000 + ((index * 37) % 9_000),
    createdAt: new Date(start + index * 400_000),
  }));
}
