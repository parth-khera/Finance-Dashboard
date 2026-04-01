import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { TrendingUp, TrendingDown, Flame, Target, Zap, AlertCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getMonthlyData, getCategoryBreakdown, getSummary, fmt } from '../utils/helpers';
import { CATEGORY_COLORS } from '../data/mockData';
import { Card } from './ui';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 26 } },
};

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl px-3 py-2.5 shadow-xl text-xs">
      {label && <p className="font-semibold text-zinc-700 dark:text-zinc-200 mb-1">{label}</p>}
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

function InsightChip({ icon: Icon, color, label, value, sub }) {
  return (
    <motion.div variants={fadeUp} className="card card-hover p-4 flex gap-3 items-start">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon size={16} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium uppercase tracking-wide">{label}</p>
        <p className="text-base font-bold text-zinc-900 dark:text-zinc-100 mt-0.5 truncate">{value}</p>
        {sub && <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

export default function Insights() {
  const { transactions } = useStore();
  const monthly    = getMonthlyData(transactions);
  const categories = getCategoryBreakdown(transactions);
  const { income, expenses } = getSummary(transactions);

  const last = monthly[monthly.length - 1];
  const prev = monthly[monthly.length - 2];
  const savingsRate  = last?.income > 0 ? Math.round(((last.income - last.expenses) / last.income) * 100) : 0;
  const expenseDelta = last && prev ? last.expenses - prev.expenses : 0;
  const avgExpenses  = monthly.length ? Math.round(monthly.reduce((s, m) => s + m.expenses, 0) / monthly.length) : 0;
  const topCat       = categories[0];

  // Smart observations
  const observations = [];
  if (expenseDelta > 0)
    observations.push({ icon: AlertCircle, color: 'text-amber-500', text: `Expenses rose by ${fmt(expenseDelta)} vs last month.` });
  else if (expenseDelta < 0)
    observations.push({ icon: TrendingDown, color: 'text-emerald-500', text: `Great — expenses dropped by ${fmt(Math.abs(expenseDelta))} vs last month.` });
  if (savingsRate >= 30)
    observations.push({ icon: Zap, color: 'text-indigo-500', text: `Excellent savings rate of ${savingsRate}% this month.` });
  else if (savingsRate < 10)
    observations.push({ icon: AlertCircle, color: 'text-red-500', text: `Low savings rate (${savingsRate}%) — consider cutting discretionary spend.` });
  if (topCat)
    observations.push({ icon: Flame, color: 'text-orange-500', text: `${topCat.name} is your biggest expense at ${fmt(topCat.value)} total.` });

  // Running balance
  let running = 0;
  const balanceTrend = monthly.map(m => {
    running += m.income - m.expenses;
    return { month: m.month, balance: running };
  });

  return (
    <div className="flex flex-col gap-4">
      {/* KPI chips */}
      <motion.div variants={stagger} initial="hidden" animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <InsightChip icon={Flame}       color="bg-orange-500"  label="Top Category"       value={topCat?.name || '—'}       sub={topCat ? fmt(topCat.value) : 'No data'} />
        <InsightChip icon={Target}      color="bg-indigo-600"  label="Savings Rate"        value={`${savingsRate}%`}          sub={last?.month || '—'} />
        <InsightChip
          icon={expenseDelta <= 0 ? TrendingDown : TrendingUp}
          color={expenseDelta <= 0 ? 'bg-emerald-500' : 'bg-red-500'}
          label="vs Last Month"
          value={expenseDelta === 0 ? 'No change' : `${expenseDelta > 0 ? '+' : ''}${fmt(expenseDelta)}`}
          sub="in expenses"
        />
        <InsightChip icon={Zap}         color="bg-violet-500"  label="Avg Monthly Spend"  value={fmt(avgExpenses)}           sub="across all months" />
      </motion.div>

      {/* Smart observations */}
      {observations.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="card p-4">
          <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">Smart Observations</p>
          <ul className="flex flex-col gap-2">
            {observations.map((o, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                <o.icon size={15} className={`mt-0.5 flex-shrink-0 ${o.color}`} />
                {o.text}
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="card p-5">
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 mb-1">Balance Growth</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-4">Cumulative net worth over time</p>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={balanceTrend} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="insGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#6366f1" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid {...gridStyle} vertical={false} />
              <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={false} />
              <YAxis tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={v => `$${v/1000}k`} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="balance" name="Balance"
                stroke="#6366f1" strokeWidth={2} fill="url(#insGrad)" dot={false} activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="card p-5">
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 mb-1">Top Spending Categories</p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500 mb-4">Where your money goes</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={categories.slice(0, 6)} layout="vertical" barSize={12}
              margin={{ top: 0, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid {...gridStyle} horizontal={false} />
              <XAxis type="number" tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={v => `$${v/1000}k`} />
              <YAxis type="category" dataKey="name" tick={axisStyle} tickLine={false} axisLine={false} width={88} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="value" name="Spent" radius={[0, 4, 4, 0]}>
                {categories.slice(0, 6).map(c => (
                  <Cell key={c.name} fill={CATEGORY_COLORS[c.name] || '#71717a'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Monthly comparison table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
        className="card p-5">
        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 mb-4">Monthly Breakdown</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800">
                {['Month','Income','Expenses','Net','Savings Rate'].map(h => (
                  <th key={h} className="text-left pb-3 px-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...monthly].reverse().map((m, i) => {
                const net  = m.income - m.expenses;
                const rate = m.income > 0 ? Math.round((net / m.income) * 100) : 0;
                return (
                  <motion.tr key={m.month}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 + i * 0.04 }}
                    className="border-b border-zinc-50 dark:border-zinc-800/50 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors">
                    <td className="py-3 px-2 font-medium text-zinc-800 dark:text-zinc-200 text-xs">{m.month}</td>
                    <td className="py-3 px-2 text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums text-xs">{fmt(m.income)}</td>
                    <td className="py-3 px-2 text-red-600 dark:text-red-400 font-semibold tabular-nums text-xs">{fmt(m.expenses)}</td>
                    <td className={`py-3 px-2 font-bold tabular-nums text-xs ${net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {net >= 0 ? '+' : ''}{fmt(net)}
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden max-w-[72px]">
                          <div className={`h-full rounded-full transition-all ${rate >= 20 ? 'bg-emerald-500' : rate >= 0 ? 'bg-amber-400' : 'bg-red-500'}`}
                            style={{ width: `${Math.max(0, Math.min(100, rate))}%` }} />
                        </div>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">{rate}%</span>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
