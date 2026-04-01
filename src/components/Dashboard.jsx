import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { fmt, fmtDate } from '../utils/helpers';
import { CATEGORY_COLORS } from '../data/mockData';
import SummaryCards from './SummaryCards';
import Charts from './Charts';

export default function Dashboard() {
  const { transactions, setTab } = useStore();
  const recent = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-4">
      <SummaryCards />
      <Charts />

      {/* Recent transactions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 28 }}
        className="card p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">Recent Activity</p>
            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Latest 6 transactions</p>
          </div>
          <button
            onClick={() => setTab('transactions')}
            className="flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors cursor-pointer"
          >
            View all <ArrowRight size={12} />
          </button>
        </div>

        {recent.length === 0 ? (
          <p className="text-center py-10 text-sm text-zinc-400 dark:text-zinc-500">No transactions yet</p>
        ) : (
          <ul className="flex flex-col divide-y divide-zinc-50 dark:divide-zinc-800/60">
            {recent.map((t, i) => (
              <motion.li
                key={t.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.32 + i * 0.05, type: 'spring', stiffness: 300, damping: 28 }}
                className="flex items-center gap-3 py-3 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 -mx-2 px-2 rounded-xl transition-colors"
              >
                {/* Category dot */}
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-white text-xs font-bold"
                  style={{ background: CATEGORY_COLORS[t.category] || '#71717a' }}
                >
                  {t.category[0]}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200 truncate">{t.description}</p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">
                    {t.category} · {fmtDate(t.date)}
                  </p>
                </div>

                <span className={`text-sm font-semibold tabular-nums flex-shrink-0
                  ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {t.type === 'income' ? '+' : ''}{fmt(t.amount)}
                </span>
              </motion.li>
            ))}
          </ul>
        )}
      </motion.div>
    </div>
  );
}
