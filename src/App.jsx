import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from './store/useStore';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Insights from './components/Insights';

const pageVariants = {
  initial: { opacity: 0, y: 10 },
  enter:   { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 280, damping: 28 } },
  exit:    { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

function Page({ children }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const { activeTab, dark } = useStore();

  // Sync dark class on mount
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, []);

  return (
    <div className="min-h-screen bg-page transition-colors duration-300">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <Page key="dashboard"><Dashboard /></Page>
          )}
          {activeTab === 'transactions' && (
            <Page key="transactions"><Transactions /></Page>
          )}
          {activeTab === 'insights' && (
            <Page key="insights"><Insights /></Page>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
