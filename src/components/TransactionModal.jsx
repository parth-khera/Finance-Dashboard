import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { CATEGORIES } from '../data/mockData';
import { Button } from './ui';

const EMPTY = {
  description: '', amount: '', category: 'Food & Dining',
  type: 'expense', date: new Date().toISOString().slice(0, 10),
};

export default function TransactionModal({ transaction, onClose }) {
  const { addTransaction, editTransaction } = useStore();
  const [form, setForm] = useState(EMPTY);

  useEffect(() => {
    if (transaction) setForm({ ...transaction, amount: Math.abs(transaction.amount) });
    else setForm(EMPTY);
  }, [transaction]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const amount = parseFloat(form.amount);
    if (!form.description.trim() || isNaN(amount) || amount <= 0) return;
    const payload = {
      ...form,
      amount: form.type === 'expense' ? -amount : amount,
      id: transaction?.id ?? Date.now(),
    };
    transaction ? editTransaction(payload) : addTransaction(payload);
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          key="modal"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 340, damping: 30 }}
          className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100 dark:border-zinc-800">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {transaction ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <button onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
              <X size={15} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
            {/* Type toggle */}
            <div className="flex rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700 p-0.5 gap-0.5 bg-zinc-100 dark:bg-zinc-800">
              {['expense', 'income'].map(t => (
                <button key={t} type="button" onClick={() => set('type', t)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer capitalize
                    ${form.type === t
                      ? t === 'expense'
                        ? 'bg-white dark:bg-zinc-900 text-red-600 dark:text-red-400 shadow-sm'
                        : 'bg-white dark:bg-zinc-900 text-emerald-600 dark:text-emerald-400 shadow-sm'
                      : 'text-zinc-400 dark:text-zinc-500'}`}>
                  {t}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">Description</label>
              <input className="input-base" value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="e.g. Grocery Store" required />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">Amount (USD)</label>
                <input className="input-base" type="number" min="0.01" step="0.01"
                  value={form.amount} onChange={e => set('amount', e.target.value)}
                  placeholder="0.00" required />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">Date</label>
                <input className="input-base" type="date" value={form.date}
                  onChange={e => set('date', e.target.value)} required />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">Category</label>
              <select className="input-base" value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="flex gap-2 pt-1">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="primary" className="flex-1">
                {transaction ? 'Save Changes' : 'Add Transaction'}
              </Button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
