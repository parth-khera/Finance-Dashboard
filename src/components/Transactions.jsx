import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Pencil, Trash2, ArrowUp, ArrowDown, ChevronsUpDown, Download, AlertTriangle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { applyFilters, getAvailableMonths, fmt, fmtDate, monthLabel } from '../utils/helpers';
import { CATEGORIES, CATEGORY_COLORS } from '../data/mockData';
import { Button, Badge, cn } from './ui';
import TransactionModal from './TransactionModal';

function SortIcon({ field, sort }) {
  if (sort.field !== field) return <ChevronsUpDown size={12} className="text-zinc-400" />;
  return sort.dir === 'asc' ? <ArrowUp size={12} className="text-indigo-500" /> : <ArrowDown size={12} className="text-indigo-500" />;
}

const rowVariants = {
  hidden: { opacity: 0, x: -8 },
  show:   (i) => ({ opacity: 1, x: 0, transition: { delay: i * 0.03, type: 'spring', stiffness: 300, damping: 28 } }),
  exit:   { opacity: 0, x: 8, transition: { duration: 0.15 } },
};

export default function Transactions() {
  const { transactions, role, filters, sort, setFilter, setSort, deleteTransaction } = useStore();
  const [modal, setModal]     = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const isAdmin = role === 'admin';

  const months   = getAvailableMonths(transactions);
  const filtered = applyFilters(transactions, filters, sort);

  const handleSort = (field) => {
    setSort({ field, dir: sort.field === field && sort.dir === 'asc' ? 'desc' : 'asc' });
  };

  const exportCSV = () => {
    const rows = [
      'Date,Description,Category,Type,Amount',
      ...filtered.map(t => `${t.date},"${t.description}",${t.category},${t.type},${t.amount}`),
    ];
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' })),
      download: 'transactions.csv',
    });
    a.click();
  };

  const selCls = "input-base pr-8 appearance-none cursor-pointer";

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-2 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <input
              className="input-base pl-9"
              placeholder="Search transactions…"
              value={filters.search}
              onChange={e => setFilter({ search: e.target.value })}
            />
          </div>

          <select className={selCls} value={filters.category} onChange={e => setFilter({ category: e.target.value })}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>

          <select className={selCls} value={filters.type} onChange={e => setFilter({ type: e.target.value })}>
            <option value="all">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          <select className={selCls} value={filters.month} onChange={e => setFilter({ month: e.target.value })}>
            <option value="all">All Months</option>
            {months.map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}
          </select>

          <div className="flex gap-2 ml-auto">
            <Button variant="outline" size="sm" onClick={exportCSV}>
              <Download size={13} /> Export
            </Button>
            {isAdmin && (
              <Button variant="primary" size="sm" onClick={() => setModal('add')}>
                <Plus size={13} /> Add
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-800">
                {[['date','Date'],['description','Description'],['category','Category'],['type','Type'],['amount','Amount']].map(([f, l]) => (
                  <th key={f}
                    onClick={() => handleSort(f)}
                    className="text-left px-4 py-3 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider cursor-pointer hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors select-none">
                    <span className="flex items-center gap-1.5">
                      {l} <SortIcon field={f} sort={sort} />
                    </span>
                  </th>
                ))}
                {isAdmin && <th className="px-4 py-3 w-16" />}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {filtered.length === 0 ? (
                  <tr key="empty">
                    <td colSpan={isAdmin ? 6 : 5}>
                      <div className="flex flex-col items-center justify-center py-16 gap-2">
                        <Search size={28} className="text-zinc-300 dark:text-zinc-600" />
                        <p className="text-sm text-zinc-400 dark:text-zinc-500">No transactions found</p>
                      </div>
                    </td>
                  </tr>
                ) : filtered.map((t, i) => (
                  <motion.tr
                    key={t.id}
                    custom={i}
                    variants={rowVariants}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    layout
                    className="border-b border-zinc-50 dark:border-zinc-800/60 hover:bg-zinc-50 dark:hover:bg-zinc-800/30 transition-colors group"
                  >
                    <td className="px-4 py-3 text-xs text-zinc-400 dark:text-zinc-500 whitespace-nowrap font-mono">
                      {fmtDate(t.date)}
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-800 dark:text-zinc-200 max-w-[200px] truncate">
                      {t.description}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full"
                        style={{
                          background: (CATEGORY_COLORS[t.category] || '#71717a') + '18',
                          color: CATEGORY_COLORS[t.category] || '#71717a',
                        }}>
                        {t.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={t.type}>{t.type}</Badge>
                    </td>
                    <td className={cn(
                      'px-4 py-3 font-semibold tabular-nums whitespace-nowrap',
                      t.type === 'income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    )}>
                      {t.type === 'income' ? '+' : ''}{fmt(t.amount)}
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setModal(t)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors cursor-pointer">
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => setDeleteId(t.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    )}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2.5 border-t border-zinc-100 dark:border-zinc-800">
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
            {filtered.length !== transactions.length && ` · ${transactions.length} total`}
          </p>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <TransactionModal
          transaction={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
        />
      )}

      {/* Delete confirm */}
      <AnimatePresence>
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={e => e.target === e.currentTarget && setDeleteId(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 340, damping: 30 }}
              className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6 max-w-sm w-full"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/40 flex items-center justify-center">
                  <AlertTriangle size={16} className="text-red-500" />
                </div>
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm">Delete Transaction?</h3>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-5 leading-relaxed">
                This action is permanent and cannot be undone.
              </p>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setDeleteId(null)}>Cancel</Button>
                <Button variant="danger" className="flex-1" onClick={() => { deleteTransaction(deleteId); setDeleteId(null); }}>
                  Delete
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
