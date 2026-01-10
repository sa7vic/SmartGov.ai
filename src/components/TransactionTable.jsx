import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Download, Filter, List, ChevronDown, ChevronUp } from 'lucide-react';
import Papa from 'papaparse';
function TransactionTable({ transactions }) {
  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [sortField, setSortField] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;
  const filtered = transactions.filter(t => {
    const matchesSearch =
      t.vendors?.name. toLowerCase().includes(search.toLowerCase()) ||
      t.departments?.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase());
    const matchesRisk = riskFilter === 'ALL' || t.riskAnalysis?. level === riskFilter;
    return matchesSearch && matchesRisk;
  });
  const sorted = [...filtered].sort((a, b) => {
    let aVal, bVal;
    if (sortField === 'amount') {
      aVal = parseFloat(a.amount);
      bVal = parseFloat(b. amount);
    } else if (sortField === 'date') {
      aVal = new Date(a.date);
      bVal = new Date(b.date);
    } else if (sortField === 'risk') {
      aVal = a.riskAnalysis?.score || 0;
      bVal = b.riskAnalysis?.score || 0;
    }
    return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
  });
  const totalPages = Math.ceil(sorted.length / itemsPerPage);
  const startIdx = (currentPage - 1) * itemsPerPage;
  const paginatedTransactions = sorted.slice(startIdx, startIdx + itemsPerPage);
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };
  const downloadCSV = () => {
    const exportData = sorted.map(t => ({
      date: t.date,
      vendor: t.vendors?.name,
      department: t.departments?. name,
      amount: t. amount,
      description: t.description,
      risk_score: t.riskAnalysis?. score || 0,
      risk_level: t.riskAnalysis?.level || 'LOW'
    }));
    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document. createElement('a');
    a.href = url;
    a. download = 'transactions_export.csv';
    a.click();
  };
  const getRiskColor = (level) => {
    switch(level) {
      case 'HIGH': return 'bg-red-900/50 text-red-400 border-red-500/50';
      case 'MEDIUM': return 'bg-orange-900/50 text-orange-400 border-orange-500/50';
      case 'LOW': return 'bg-green-900/50 text-green-400 border-green-500/50';
      default: return 'bg-gray-800/50 text-gray-400 border-gray-500/50';
    }
  };
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity:  1, y: 0 }}
        className="glass rounded-2xl shadow-2xl p-8 border border-white/10"
      >
        <div className="flex items-center gap-4 mb-6">
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-xl"
          >
            <List size={32} />
          </motion.div>
          <div>
            <h1 className="text-4xl font-black text-white">All Transactions</h1>
            <p className="text-gray-400 mt-1">Browse and analyze all spending data</p>
          </div>
        </div>
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="relative md:col-span-2"
          >
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search by vendor, department, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-800/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50 transition"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay:  0.2 }}
            className="relative"
          >
            <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="w-full bg-gray-800/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-blue-500/50 appearance-none cursor-pointer transition"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="HIGH">High Risk Only</option>
              <option value="MEDIUM">Medium Risk Only</option>
              <option value="LOW">Low Risk Only</option>
            </select>
          </motion.div>
        </div>
        {/* Stats */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity:  1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-xl p-4 border border-white/10">
            <p className="text-gray-400 text-sm">Total Results</p>
            <p className="text-2xl font-black text-white">{sorted.length}</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-xl p-4 border border-red-500/30">
            <p className="text-red-400 text-sm">High Risk</p>
            <p className="text-2xl font-black text-white">
              {sorted.filter(t => t.riskAnalysis?.level === 'HIGH').length}
            </p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-xl p-4 border border-orange-500/30">
            <p className="text-orange-400 text-sm">Medium Risk</p>
            <p className="text-2xl font-black text-white">
              {sorted. filter(t => t.riskAnalysis?.level === 'MEDIUM').length}
            </p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.05 }} className="glass rounded-xl p-4 border border-green-500/30">
            <p className="text-green-400 text-sm">Low Risk</p>
            <p className="text-2xl font-black text-white">
              {sorted.filter(t => t.riskAnalysis?.level === 'LOW').length}
            </p>
          </motion.div>
        </motion.div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={downloadCSV}
          className="mt-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-xl hover:from-green-700 hover:to-emerald-700 transition font-bold shadow-lg flex items-center gap-2 border border-green-500/50"
        >
          <Download size={20} />
          Export to CSV
        </motion.button>
      </motion.div>
      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity:  1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass rounded-2xl shadow-2xl border border-white/10 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-800/50">
              <tr>
                <th
                  onClick={() => handleSort('date')}
                  className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition"
                >
                  <div className="flex items-center gap-2">
                    Date
                    {sortField === 'date' && (sortOrder === 'asc' ?  <ChevronUp size={16} /> : <ChevronDown size={16} />)}
                  </div>
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Vendor
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">
                  Description
                </th>
                <th
                  onClick={() => handleSort('amount')}
                  className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition"
                >
                  <div className="flex items-center gap-2">
                    Amount
                    {sortField === 'amount' && (sortOrder === 'asc' ? <ChevronUp size={16} /> :  <ChevronDown size={16} />)}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('risk')}
                  className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider cursor-pointer hover:text-white transition"
                >
                  <div className="flex items-center gap-2">
                    Risk
                    {sortField === 'risk' && (sortOrder === 'asc' ? <ChevronUp size={16} /> :  <ChevronDown size={16} />)}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {paginatedTransactions.map((transaction, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.02 }}
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                  className="transition"
                >
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {new Date(transaction.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-white">
                    {transaction.vendors?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {transaction.departments?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400 max-w-xs truncate">
                    {transaction.description}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-yellow-400">
                    ${parseFloat(transaction.amount).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getRiskColor(transaction.riskAnalysis?.level)}`}>
                      {transaction.riskAnalysis?.level || 'LOW'} ({transaction.riskAnalysis?.score || 0})
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        {totalPages > 1 && (
          <div className="bg-gray-800/50 border-t border-white/10 px-6 py-4 flex items-center justify-between">
            <p className="text-sm text-gray-400">
              Showing {startIdx + 1} to {Math.min(startIdx + itemsPerPage, sorted.length)} of {sorted.length} results
            </p>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition font-semibold"
              >
                Previous
              </motion.button>
              <span className="px-4 py-2 bg-blue-500/20 text-blue-400 rounded-lg font-bold border border-blue-500/50">
                {currentPage} / {totalPages}
              </span>
              <motion.button
                whileHover={{ scale:  1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition font-semibold"
              >
                Next
              </motion.button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
export default TransactionTable;