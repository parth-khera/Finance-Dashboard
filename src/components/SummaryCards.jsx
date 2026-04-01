import { motion } from 'framer-motion';
import { Wallet, TrendingUp, TrendingDown, Percent } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getSummary, fmt } from '../utils/helpers';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show:   { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 28 } },
};

function StatCard({ label, value, sub, icon: Icon, iconBg, valueColor }) {
  return (
    <motion.div variants={item}
      className="card card-hover p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          <Icon size={18} className="text-white" strokeWidth={2} />
        </div>
        {sub && (
          <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">{sub}</span>
        )}
      </div>
      <div>
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-1">{label}</p>
        <p className={`text-2xl font-bold tracking-tight ${valueColor || 'text-zinc-900 dark:text-zinc-100'}`}>
          {fmt(value)}
        </p>
      </div>
    </motion.div>
  );
}

export default function SummaryCards() {
  const { transactions } = useStore();
  const { income, expenses, balance } = getSummary(transactions);
  const savingsRate = income > 0 ? Math.round(((income - expenses) / income) * 100) : 0;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3"
    >
      <StatCard
        label="Net Balance"
        value={balance}
        icon={Wallet}
        iconBg="bg-indigo-600"
        valueColor={balance >= 0 ? 'text-zinc-900 dark:text-zinc-100' : 'text-red-500'}
      />
      <StatCard
        label="Total Income"
        value={income}
        icon={TrendingUp}
        iconBg="bg-emerald-500"
        valueColor="text-emerald-600 dark:text-emerald-400"
      />
      <StatCard
        label="Total Expenses"
        value={expenses}
        icon={TrendingDown}
        iconBg="bg-red-500"
        valueColor="text-red-600 dark:text-red-400"
      />
      <StatCard
        label="Savings Rate"
        value={savingsRate}
        icon={Percent}
        iconBg="bg-violet-500"
        sub="of income"
        valueColor={savingsRate >= 20 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-500'}
      />
    </motion.div>
  );
}
