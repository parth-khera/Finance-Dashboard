import { motion } from 'framer-motion';
import { LayoutDashboard, ArrowLeftRight, Lightbulb, Sun, Moon, ChevronDown } from 'lucide-react';
import { useStore } from '../store/useStore';
import { cn } from './ui';

const TABS = [
  { id: 'dashboard',    label: 'Overview',      icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions',  icon: ArrowLeftRight  },
  { id: 'insights',     label: 'Insights',      icon: Lightbulb       },
];

export default function Navbar() {
  const { activeTab, setTab, role, setRole, dark, toggleDark } = useStore();

  return (
    <header className="sticky top-0 z-50 glass border-b border-zinc-200/60 dark:border-zinc-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-6">

        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-500/40">
            <span className="text-white text-xs font-bold tracking-tight">FQ</span>
          </div>
          <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 hidden sm:block tracking-tight">
            FinanceIQ
          </span>
        </div>

        {/* Nav tabs */}
        <nav className="flex items-center gap-1 flex-1">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={cn(
                  'relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors duration-150 cursor-pointer',
                  active
                    ? 'text-indigo-600 dark:text-indigo-400'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                )}
              >
                <Icon size={15} strokeWidth={active ? 2.2 : 1.8} />
                <span className="hidden sm:block">{label}</span>
                {active && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg -z-10"
                    transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Role selector */}
          <div className="relative">
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="appearance-none pl-3 pr-7 py-1.5 rounded-lg text-xs font-medium border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/80 text-zinc-700 dark:text-zinc-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition-colors"
            >
              <option value="admin">Admin</option>
              <option value="viewer">Viewer</option>
            </select>
            <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
          </div>

          {/* Dark toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleDark}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <motion.div
              key={dark ? 'sun' : 'moon'}
              initial={{ rotate: -30, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </motion.div>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
