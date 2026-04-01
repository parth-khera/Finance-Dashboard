import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { useStore } from '../store/useStore';
import { getMonthlyData, getCategoryBreakdown, fmt } from '../utils/helpers';
import { CATEGORY_COLORS } from '../data/mockData';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 28, delay: 0.15 } },
};

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2.5 shadow-xl text-xs">
      {label && <p className="font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">{label}</p>}
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-zinc-500 dark:text-zinc-400">{p.name}:</span>
          <span className="font-semibold text-zinc-800 dark:text-zinc-200">{fmt(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

const axisStyle = { fontSize: 11, fill: '#71717a' };
const gridStyle = { stroke: 'rgb(var(--border))', strokeDasharray: '3 3' };

export default function Charts() {
  const { transactions } = useStore();
  const monthly    = getMonthlyData(transactions);
  const categories = getCategoryBreakdown(transactions);

  // Running balance for area chart
  let running = 0;
  const balanceTrend = monthly.map(m => {
    running += m.income - m.expenses;
    return { month: m.month, balance: running, income: m.income, expenses: m.expenses };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
      {/* Area chart — spans 3 cols */}
      <motion.div variants={fadeUp} initial="hidden" animate="show"
        className="card p-5 lg:col-span-3">
        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 mb-1">Balance Trend</p>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-4">Cumulative net balance over time</p>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={balanceTrend} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#6366f1" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0}    />
              </linearGradient>
            </defs>
            <CartesianGrid {...gridStyle} vertical={false} />
            <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={false} />
            <YAxis tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={v => `$${v/1000}k`} />
            <Tooltip content={<ChartTooltip />} />
            <Area type="monotone" dataKey="balance" name="Balance"
              stroke="#6366f1" strokeWidth={2} fill="url(#balGrad)" dot={false} activeDot={{ r: 4, fill: '#6366f1' }} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Donut — spans 2 cols */}
      <motion.div variants={fadeUp} initial="hidden" animate="show"
        style={{ transitionDelay: '0.1s' }}
        className="card p-5 lg:col-span-2">
        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 mb-1">Spending Breakdown</p>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-2">By category</p>
        <div className="flex flex-col items-center">
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={categories} cx="50%" cy="50%" innerRadius={48} outerRadius={72}
                dataKey="value" paddingAngle={2} strokeWidth={0}>
                {categories.map(c => (
                  <Cell key={c.name} fill={CATEGORY_COLORS[c.name] || '#71717a'} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <ul className="w-full flex flex-col gap-1.5 mt-1">
            {categories.slice(0, 5).map(c => (
              <li key={c.name} className="flex items-center gap-2 text-xs">
                <span className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ background: CATEGORY_COLORS[c.name] || '#71717a' }} />
                <span className="text-zinc-500 dark:text-zinc-400 flex-1 truncate">{c.name}</span>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">{fmt(c.value)}</span>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>

      {/* Bar chart — full width */}
      <motion.div variants={fadeUp} initial="hidden" animate="show"
        style={{ transitionDelay: '0.2s' }}
        className="card p-5 lg:col-span-5">
        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 mb-1">Monthly Income vs Expenses</p>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-4">Side-by-side comparison</p>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={monthly} barGap={3} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
            <CartesianGrid {...gridStyle} vertical={false} />
            <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={false} />
            <YAxis tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={v => `$${v/1000}k`} />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Bar dataKey="income"   name="Income"   fill="#22c55e" radius={[4,4,0,0]} maxBarSize={32} />
            <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4,4,0,0]} maxBarSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
