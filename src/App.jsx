import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Home, Search, Zap, List, BookOpen, Upload, TrendingUp, Activity, Sparkles } from 'lucide-react';
import PublicDashboard from './components/PublicDashboard';
import InvestigationMode from './components/InvestigationMode';
import WhatIfSimulator from './components/WhatIfSimulator';
import TransactionTable from './components/TransactionTable';
import HowItWorks from './components/HowItWorks';
import CSVUpload from './components/CSVUpload';
import { fetchTransactionsWithDetails, fetchDepartments } from './lib/supabaseClient';
import { calculateBatchRiskScores } from './engine/riskEngine';
function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    loadData();
  }, []);
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [transactionsData, departmentsData] = await Promise.all([
        fetchTransactionsWithDetails(),
        fetchDepartments()
      ]);
      const transactionsWithRisk = calculateBatchRiskScores(transactionsData);
      setTransactions(transactionsWithRisk);
      setDepartments(departmentsData);
    } catch (err) {
      console.error('Error loading data:', err);
      setError(err. message);
    } finally {
      setLoading(false);
    }
  };
  const tabs = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <Home size={20} />
    },
    {
      id: 'transactions',
      label: 'Transactions',
      icon:   <List size={20} />
    },
    {
      id: 'investigation',
      label: 'Investigation',
      icon: <Search size={20} />
    },
    {
      id:   'simulator',
      label: 'Simulator',
      icon: <Zap size={20} />
    },
    {
      id: 'upload',
      label: 'Upload CSV',
      icon: <Upload size={20} />
    },
    {
      id:   'how-it-works',
      label: 'About',
      icon: <BookOpen size={20} />
    }
  ];
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center"
      >
        <div className="text-center">
          <motion.div
            className="relative mb-8"
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat:  Infinity, ease: "linear" }}
          >
            <div className="w-32 h-32 border-8 border-gray-700 border-t-yellow-500 rounded-full mx-auto"></div>
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              <Shield className="text-yellow-500" size={48} />
            </motion.div>
          </motion.div>
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent mb-4"
          >
            SmartGov.ai
          </motion.h2>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-center gap-3 text-gray-400"
          >
            <Activity className="animate-pulse text-blue-400" size={20} />
            <p className="text-xl">Loading intelligence system...</p>
          </motion.div>
        </div>
      </motion.div>
    );
  }
  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity:  1, scale: 1 }}
        className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ y: 50 }}
          animate={{ y: 0 }}
          className="glass rounded-3xl shadow-2xl p-8 max-w-md border border-red-500/50"
        >
          <div className="text-6xl mb-4 text-center">⚠️</div>
          <h2 className="text-3xl font-bold text-white mb-4 text-center">Error Loading Data</h2>
          <div className="bg-red-900/30 border border-red-500/50 rounded-xl p-4 mb-6">
            <p className="text-red-300 text-sm font-mono">{error}</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={loadData}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold py-4 px-6 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all shadow-lg"
          >
            Try Again
          </motion.button>
        </motion.div>
      </motion.div>
    );
  }
  const highRisk = transactions.filter(t => t.riskAnalysis?.level === 'HIGH').length;
  const avgRisk = transactions.length > 0
    ? (transactions.reduce((sum, t) => sum + (t.riskAnalysis?.score || 0), 0) / transactions.length).toFixed(0)
    : 0;
  const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 }
  };
  return (
    <div className="min-h-screen bg-transparent">
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness:  100 }}
        className="bg-gray-900/80 backdrop-blur-xl border-b border-yellow-500/20 sticky top-0 z-50 shadow-2xl"
      >
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <motion.div
              className="flex items-center gap-4"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity:  1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.div
                className="relative bg-gradient-to-br from-yellow-500 via-yellow-600 to-yellow-700 p-3 rounded-2xl shadow-2xl"
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring" }}
              >
                <Shield size={36} className="text-gray-900" />
                <div className="absolute inset-0 shimmer rounded-2xl"></div>
              </motion.div>
              <div>
                <h1 className="text-3xl font-black bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 bg-clip-text text-transparent flex items-center gap-2">
                  SmartGov.ai
                  <motion.div
                    animate={{ rotate: [0, 15, -15, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Sparkles size={24} className="text-yellow-500" />
                  </motion.div>
                </h1>
                <p className="text-sm text-gray-400 font-medium">Premium Intelligence Platform</p>
              </div>
            </motion.div>
            <motion.div
              className="hidden md:flex items-center gap-4"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass-gold rounded-xl p-4 text-center border border-yellow-500/30"
              >
                <p className="text-xs text-yellow-500 uppercase tracking-wide font-bold">Transactions</p>
                <p className="text-2xl font-bold text-white">{transactions.length.  toLocaleString()}</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass rounded-xl p-4 text-center border border-blue-500/30"
              >
                <p className="text-xs text-blue-400 uppercase tracking-wide font-bold">Avg Risk</p>
                <p className="text-2xl font-bold text-blue-400">{avgRisk}</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="glass rounded-xl p-4 text-center border border-red-500/30"
              >
                <p className="text-xs text-red-400 uppercase tracking-wide font-bold">High Risk</p>
                <p className="text-2xl font-bold text-red-400">{highRisk}</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
        {/* Navigation */}
        <nav className="border-t border-yellow-500/20 overflow-x-auto">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex gap-2 py-2">
              {tabs.map((tab, index) => (
                <motion.button
                  key={tab.id}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveTab(tab. id)}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap ${
                    activeTab === tab. id
                      ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-900 shadow-lg shadow-yellow-500/50'
                      : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent hover:border-yellow-500/30'
                  }`}
                >
                  {tab.  icon}
                  <span>{tab.label}</span>
                </motion.button>
              ))}
            </div>
          </div>
        </nav>
      </motion.header>
      {/* Main Content with Page Transitions */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial="initial"
            animate="animate"
            exit="exit"
            variants={pageVariants}
            transition={{ duration: 0.3 }}
          >
            {activeTab === 'dashboard' && (
              <PublicDashboard transactions={transactions} departments={departments} />
            )}
            {activeTab === 'how-it-works' && (
              <HowItWorks />
            )}
            {activeTab === 'transactions' && (
              <TransactionTable transactions={transactions} />
            )}
            {activeTab === 'investigation' && (
              <InvestigationMode transactions={transactions} departments={departments} />
            )}
            {activeTab === 'simulator' && (
              <WhatIfSimulator transactions={transactions} />
            )}
            {activeTab === 'upload' && (
              <CSVUpload />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-gray-900/80 backdrop-blur-xl border-t border-yellow-500/20 py-8 mt-16"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity:  1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-2 rounded-xl">
                  <Shield size={24} className="text-gray-900" />
                </div>
                <h3 className="font-bold text-xl text-white">SmartGov.ai</h3>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Premium government spending analysis powered by explainable rule-based intelligence.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity:  1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-yellow-500 to-yellow-600 rounded"></div>
                Quick Links
              </h4>
              <ul className="space-y-2 text-sm">
                {tabs.map(tab => (
                  <motion.li key={tab.id} whileHover={{ x: 5 }}>
                    <button
                      onClick={() => setActiveTab(tab. id)}
                      className="text-gray-400 hover:text-yellow-500 transition flex items-center gap-2 group"
                    >
                      <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full opacity-0 group-hover:opacity-100 transition"></div>
                      {tab.  label}
                    </button>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay:  0.8 }}
            >
              <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-blue-600 rounded"></div>
                Mission
              </h4>
              <p className="text-gray-400 text-sm leading-relaxed mb-4">
                Fighting corruption through transparent, explainable analysis of public spending data.
              </p>
              <div className="flex gap-3">
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="glass-gold rounded-lg p-3 text-center flex-1 border border-yellow-500/30"
                >
                  <TrendingUp className="text-yellow-500 mx-auto mb-1" size={20} />
                  <p className="text-xs text-gray-400 font-bold">Transparent</p>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="glass rounded-lg p-3 text-center flex-1 border border-blue-500/30"
                >
                  <Shield className="text-blue-400 mx-auto mb-1" size={20} />
                  <p className="text-xs text-gray-400 font-bold">Secure</p>
                </motion.div>
              </div>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="border-t border-yellow-500/20 pt-6 text-center"
          >
            <p className="text-sm text-gray-500">
              &copy; 2026 SmartGov.ai | Premium Intelligence Platform
            </p>
          </motion.div>
        </div>
      </motion.footer>
    </div>
  );
}
export default App;