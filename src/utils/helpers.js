export const fmt = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);

export const fmtDate = (d) =>
  new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function getMonthlyData(transactions) {
  const map = {};
  transactions.forEach(t => {
    const d = new Date(t.date + 'T00:00:00');
    const key = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    if (!map[key]) map[key] = { month: key, income: 0, expenses: 0, _sort: d.getFullYear() * 100 + d.getMonth() };
    if (t.type === 'income') map[key].income += t.amount;
    else map[key].expenses += Math.abs(t.amount);
  });
  return Object.values(map).sort((a, b) => a._sort - b._sort);
}

export function getCategoryBreakdown(transactions) {
  const map = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    map[t.category] = (map[t.category] || 0) + Math.abs(t.amount);
  });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function getSummary(transactions) {
  const income   = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Math.abs(t.amount), 0);
  return { income, expenses, balance: income - expenses };
}

export function applyFilters(transactions, filters, sort) {
  let r = [...transactions];
  if (filters.search) {
    const q = filters.search.toLowerCase();
    r = r.filter(t => t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  }
  if (filters.category !== 'all') r = r.filter(t => t.category === filters.category);
  if (filters.type !== 'all')     r = r.filter(t => t.type === filters.type);
  if (filters.month !== 'all') {
    r = r.filter(t => {
      const d = new Date(t.date + 'T00:00:00');
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` === filters.month;
    });
  }
  r.sort((a, b) => {
    let av = a[sort.field], bv = b[sort.field];
    if (sort.field === 'amount') { av = Math.abs(av); bv = Math.abs(bv); }
    if (av < bv) return sort.dir === 'asc' ? -1 : 1;
    if (av > bv) return sort.dir === 'asc' ? 1 : -1;
    return 0;
  });
  return r;
}

export function getAvailableMonths(transactions) {
  const set = new Set();
  transactions.forEach(t => {
    const d = new Date(t.date + 'T00:00:00');
    set.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  });
  return Array.from(set).sort().reverse();
}

export function monthLabel(m) {
  const [y, mo] = m.split('-');
  return new Date(+y, +mo - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
