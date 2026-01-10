import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, AlertTriangle, TrendingUp, DollarSign, Users, FileText,
  ChevronRight, Flag, Award, Shield, XCircle, Info, CheckCircle
} from 'lucide-react';
function InvestigationMode({ transactions, departments }) {
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const departmentStats = departments.map(dept => {
    const deptTransactions = transactions.filter(t =>
      t.department_id === dept.id || t.departments?. id === dept.id
    );
    const totalSpending = deptTransactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const avgRisk = deptTransactions.length > 0
      ? deptTransactions.reduce((sum, t) => sum + (t.riskAnalysis?. score || 0), 0) / deptTransactions.length
      : 0;
    const criticalRisk = deptTransactions.filter(t => t.riskAnalysis?.level === 'CRITICAL').length;
    const highRisk = deptTransactions.filter(t => t.riskAnalysis?.level === 'HIGH').length;
    const mediumRisk = deptTransactions.filter(t => t.riskAnalysis?.level === 'MEDIUM').length;
    const lowRisk = deptTransactions.filter(t => t.riskAnalysis?.level === 'LOW').length;
    const minimalRisk = deptTransactions.filter(t => t.riskAnalysis?.level === 'MINIMAL').length;
    return {
      ... dept,
      transactions: deptTransactions,
      totalSpending,
      avgRisk:  avgRisk.toFixed(0),
      criticalRisk,
      highRisk,
      mediumRisk,
      lowRisk,
      minimalRisk,
      transactionCount: deptTransactions. length
    };
  }).sort((a, b) => b.totalSpending - a.totalSpending);
  const selectedDeptData = selectedDepartment
    ? departmentStats.find(d => d.id === selectedDepartment)
    : null;
  const getRiskColor = (level) => {
    switch(level) {
      case 'CRITICAL': return 'bg-red-950/70 text-red-300 border-red-400/50';
      case 'HIGH':  return 'bg-red-900/50 text-red-400 border-red-500/50';
      case 'MEDIUM': return 'bg-orange-900/50 text-orange-400 border-orange-500/50';
      case 'LOW': return 'bg-blue-900/50 text-blue-400 border-blue-500/50';
      case 'MINIMAL': return 'bg-green-900/50 text-green-400 border-green-500/50';
      default: return 'bg-gray-800/50 text-gray-400 border-gray-500/50';
    }
  };
  const getRiskIcon = (level) => {
    switch(level) {
      case 'CRITICAL': return '🔴';
      case 'HIGH': return '🟠';
      case 'MEDIUM': return '🟡';
      case 'LOW': return '🔵';
      case 'MINIMAL': return '🟢';
      default: return '⚪';
    }
  };
  const getRiskGradient = (level) => {
    switch(level) {
      case 'CRITICAL': return 'from-red-600 to-red-700';
      case 'HIGH':  return 'from-red-500 to-red-600';
      case 'MEDIUM': return 'from-orange-500 to-orange-600';
      case 'LOW': return 'from-blue-500 to-blue-600';
      case 'MINIMAL': return 'from-green-500 to-green-600';
      default:  return 'from-gray-500 to-gray-600';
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
        <div className="flex items-center gap-4 mb-4">
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration:  0.5 }}
            className="bg-gradient-to-br from-orange-500 to-red-600 p-3 rounded-xl"
          >
            <Search size={32} className="text-white" />
          </motion.div>
          <div>
            <h1 className="text-4xl font-black text-white">Investigation Mode</h1>
            <p className="text-gray-400 mt-1">Deep dive into department spending patterns and risk profiles</p>
          </div>
        </div>
      </motion.div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Department List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x:  0 }}
          transition={{ delay: 0.1 }}
          className="lg: col-span-1 glass rounded-2xl shadow-2xl p-6 border border-white/10"
        >
          <h2 className="text-2xl font-black text-white mb-4 flex items-center gap-2">
            <Users size={24} className="text-blue-400" />
            Departments
          </h2>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
            {departmentStats.map((dept, index) => (
              <motion.button
                key={dept.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x:  0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
                whileHover={{ scale: 1.02, x: 5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSelectedDepartment(dept.id);
                  setSelectedTransaction(null);
                }}
                className={`w-full text-left p-4 rounded-xl transition border ${
                  selectedDepartment === dept.id
                    ? 'bg-blue-500/20 border-blue-500/50'
                    : 'glass border-white/10 hover:bg-white/5'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-white">{dept.name}</h3>
                  <ChevronRight
                    size={20}
                    className={`text-gray-400 transition ${selectedDepartment === dept.id ?  'text-blue-400' : ''}`} 
                  />
                </div>
                <p className="text-xs text-gray-400 mb-2">{dept.code}</p>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-400">{dept.transactionCount} transactions</span>
                  <span className="text-sm font-bold text-yellow-400">
                    Risk: {dept.avgRisk}
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {dept.criticalRisk > 0 && (
                    <motion.span
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="bg-red-950/70 text-red-300 px-2 py-1 rounded-full text-xs font-bold border border-red-400/50"
                    >
                      {dept.criticalRisk} critical
                    </motion.span>
                  )}
                  {dept.highRisk > 0 && (
                    <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded-full text-xs font-bold border border-red-500/50">
                      {dept.highRisk} high
                    </span>
                  )}
                  {dept.mediumRisk > 0 && (
                    <span className="bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full text-xs font-bold border border-orange-500/50">
                      {dept.mediumRisk} med
                    </span>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
        {/* Department Details */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {! selectedDeptData ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl shadow-2xl p-12 border border-white/10 text-center"
              >
                <Search className="text-gray-600 mx-auto mb-4" size={64} />
                <h3 className="text-2xl font-bold text-white mb-2">Select a Department</h3>
                <p className="text-gray-400">Choose a department from the list to investigate its transactions</p>
              </motion.div>
            ) : (
              <>
                {/* Department Stats */}
                <motion.div
                  key="stats"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y:  -20 }}
                  className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
                >
                  <h2 className="text-2xl font-black text-white mb-4">{selectedDeptData.name}</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="glass rounded-xl p-4 border border-blue-500/30"
                    >
                      <DollarSign className="text-blue-400 mb-2" size={24} />
                      <p className="text-xs text-gray-400">Total Spending</p>
                      <p className="text-xl font-black text-white">
                        ${(selectedDeptData.totalSpending / 1000).toFixed(0)}K
                      </p>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="glass rounded-xl p-4 border border-purple-500/30"
                    >
                      <TrendingUp className="text-purple-400 mb-2" size={24} />
                      <p className="text-xs text-gray-400">Avg Risk Score</p>
                      <p className="text-xl font-black text-white">{selectedDeptData.avgRisk}</p>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="glass rounded-xl p-4 border border-red-500/30"
                    >
                      <AlertTriangle className="text-red-400 mb-2" size={24} />
                      <p className="text-xs text-gray-400">High Risk</p>
                      <p className="text-xl font-black text-white">
                        {selectedDeptData.criticalRisk + selectedDeptData.highRisk}
                      </p>
                    </motion.div>
                    <motion.div
                      whileHover={{ scale:  1.05 }}
                      className="glass rounded-xl p-4 border border-green-500/30"
                    >
                      <FileText className="text-green-400 mb-2" size={24} />
                      <p className="text-xs text-gray-400">Transactions</p>
                      <p className="text-xl font-black text-white">{selectedDeptData.transactionCount}</p>
                    </motion.div>
                  </div>
                </motion.div>
                {/* Transactions List */}
                <motion.div
                  key="transactions"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: 0.1 }}
                  className="glass rounded-2xl shadow-2xl border border-white/10 overflow-hidden"
                >
                  <div className="p-6 bg-gray-800/50 border-b border-white/10">
                    <h3 className="text-xl font-black text-white">Transactions</h3>
                  </div>
                  <div className="max-h-[400px] overflow-y-auto">
                    {selectedDeptData.transactions
                      .sort((a, b) => (b.riskAnalysis?.score || 0) - (a.riskAnalysis?.score || 0))
                      .map((transaction, index) => (
                        <motion.button
                          key={transaction.id}
                          initial={{ opacity:  0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.03 }}
                          whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                          onClick={() => setSelectedTransaction(transaction)}
                          className={`w-full text-left p-4 border-b border-white/5 transition ${
                            selectedTransaction?.id === transaction.id ?  'bg-blue-500/10' : ''
                          }`}
                        >
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xl">{getRiskIcon(transaction.riskAnalysis?.level)}</span>
                                <p className="font-bold text-white">{transaction.vendors?.name || 'Unknown'}</p>
                              </div>
                              <p className="text-sm text-gray-400 mb-2 line-clamp-1">{transaction.description}</p>
                              <div className="flex items-center gap-3 text-xs text-gray-500">
                                <span>{new Date(transaction.date).toLocaleDateString()}</span>
                                {transaction.riskAnalysis?.summary?. criticalIssues > 0 && (
                                  <>
                                    <span>•</span>
                                    <span className="text-red-400 font-bold">
                                      {transaction.riskAnalysis.summary.criticalIssues} critical
                                    </span>
                                  </>
                                )}
                                {transaction. riskAnalysis?.confidence && (
                                  <>
                                    <span>•</span>
                                    <span>Conf: {transaction.riskAnalysis.confidence.score}%</span>
                                  </>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-yellow-400 mb-2">
                                ${parseFloat(transaction.amount).toLocaleString()}
                              </p>
                              <span className={`px-2 py-1 text-xs font-bold rounded-full border ${getRiskColor(transaction.riskAnalysis?.level)}`}>
                                {transaction.riskAnalysis?.level || 'MINIMAL'}
                              </span>
                              {transaction.riskAnalysis?. score !== undefined && (
                                <p className="text-xs text-gray-500 mt-1">
                                  Score: {transaction.riskAnalysis.score}
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.button>
                      ))}
                  </div>
                </motion.div>
                {/* Transaction Detail Panel */}
                {selectedTransaction && selectedTransaction.riskAnalysis && (
                  <motion.div
                    key="detail-panel"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: 0.2 }}
                    className="space-y-6"
                  >
                    {/* Transaction Overview */}
                    <div className={`rounded-2xl p-6 border-2 shadow-2xl bg-gradient-to-br ${getRiskGradient(selectedTransaction.riskAnalysis. level)}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-sm font-bold text-white/80 uppercase mb-1">Risk Assessment</p>
                          <h3 className="text-4xl font-black text-white">{selectedTransaction.riskAnalysis.level}</h3>
                        </div>
                        <div className="text-right">
                          <p className="text-6xl font-black text-white/20">{selectedTransaction.riskAnalysis. score}</p>
                          <p className="text-sm text-white/80 font-bold">Score:  {selectedTransaction.riskAnalysis.score}/100</p>
                        </div>
                      </div>
                      {selectedTransaction.riskAnalysis.confidence && (
                        <div className="bg-white/10 rounded-lg p-3 mt-4">
                          <div className="flex justify-between items-center">
                            <span className="text-white/80 text-sm">Confidence</span>
                            <span className="text-white font-bold">
                              {selectedTransaction.riskAnalysis.confidence.score}% ({selectedTransaction.riskAnalysis. confidence.level})
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                    {/* Red Flags */}
                    {selectedTransaction.riskAnalysis. redFlags?. length > 0 && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-red-500/30">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <Flag className="text-red-400" size={24} />
                          Critical Red Flags ({selectedTransaction.riskAnalysis. redFlags.length})
                        </h3>
                        <div className="space-y-3">
                          {selectedTransaction. riskAnalysis.redFlags. map((flag, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity:  0, x: -20 }}
                              animate={{ opacity:  1, x: 0 }}
                              transition={{ delay:  idx * 0.1 }}
                              className="glass rounded-lg p-4 border border-red-500/50 bg-red-900/20"
                            >
                              <div className="flex items-start gap-3">
                                <span className="text-2xl flex-shrink-0">🚨</span>
                                <p className="text-red-200 font-bold">{flag}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Warnings */}
                    {selectedTransaction.riskAnalysis.warnings?. length > 0 && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-orange-500/30">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <AlertTriangle className="text-orange-400" size={24} />
                          Warnings ({selectedTransaction. riskAnalysis.warnings.length})
                        </h3>
                        <div className="space-y-3">
                          {selectedTransaction.riskAnalysis.warnings.map((warning, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity:  0, x: -20 }}
                              animate={{ opacity:  1, x: 0 }}
                              transition={{ delay:  idx * 0.1 }}
                              className="glass rounded-lg p-4 border border-orange-500/30"
                            >
                              <div className="flex items-start gap-3">
                                <span className="text-2xl flex-shrink-0">⚠️</span>
                                <p className="text-orange-200 font-bold">{warning}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Trust Factors */}
                    {selectedTransaction.riskAnalysis.trustFactors?.length > 0 && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-green-500/30">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <Award className="text-green-400" size={24} />
                          Trust Factors ({selectedTransaction.riskAnalysis.trustFactors. length})
                        </h3>
                        <div className="space-y-3">
                          {selectedTransaction.riskAnalysis.trustFactors.map((factor, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x:  -20 }}
                              animate={{ opacity: 1, x:  0 }}
                              transition={{ delay: idx * 0.1 }}
                              className="glass rounded-lg p-4 border border-green-500/30"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3 flex-1">
                                  <span className="text-2xl flex-shrink-0">✅</span>
                                  <div>
                                    <p className="text-green-200 font-bold mb-1">{factor.factor}</p>
                                    <p className="text-green-300/70 text-sm">{factor. details}</p>
                                  </div>
                                </div>
                                <span className="text-green-400 font-black text-lg">{factor.adjustment}</span>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Category Breakdown */}
                    {selectedTransaction.riskAnalysis. categoryBreakdown && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-white/10">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <TrendingUp className="text-purple-400" size={24} />
                          Risk Category Breakdown
                        </h3>
                        <div className="space-y-3">
                          {Object.entries(selectedTransaction.riskAnalysis.categoryBreakdown)
                            .filter(([_, data]) => data.rulesTriggered > 0)
                            .map(([category, data]) => (
                              <motion.div
                                key={category}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="glass rounded-lg p-4 border border-purple-500/30"
                              >
                                <div className="flex justify-between items-center mb-3">
                                  <h4 className="text-white font-bold capitalize">{category}</h4>
                                  <span className="text-purple-400 font-black text-xl">
                                    {Math.round(data.weightedScore)} pts
                                  </span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-400 mb-3">
                                  <span>{data.rulesTriggered} rule{data.rulesTriggered > 1 ? 's' : ''}</span>
                                  <span>•</span>
                                  <span>Weight: {data.weight}x</span>
                                  <span>•</span>
                                  <span>Raw Score: {data.rawScore}</span>
                                </div>
                                {/* Category Rules */}
                                {data. rules && data.rules.length > 0 && (
                                  <div className="space-y-2 mt-3">
                                    {data.rules.map((rule, idx) => (
                                      <div key={idx} className="bg-gray-800/50 rounded p-3 border border-white/5">
                                        <div className="flex justify-between items-start mb-1">
                                          <p className="text-white text-sm font-bold flex-1">{rule.rule}</p>
                                          <span className="text-yellow-400 text-xs font-bold ml-2">+{rule.points}</span>
                                        </div>
                                        <p className="text-gray-400 text-xs">{rule. details}</p>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </motion.div>
                            ))}
                        </div>
                      </div>
                    )}
                    {/* Triggered Rules (if no category breakdown) */}
                    {selectedTransaction.riskAnalysis.triggeredRules?.length > 0 && ! selectedTransaction.riskAnalysis. categoryBreakdown && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-white/10">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <Info className="text-yellow-400" size={24} />
                          Triggered Rules ({selectedTransaction.riskAnalysis. triggeredRules.length})
                        </h3>
                        <div className="space-y-3">
                          {selectedTransaction.riskAnalysis.triggeredRules.map((rule, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: idx * 0.05 }}
                              className="glass rounded-lg p-4 border border-yellow-500/30"
                            >
                              <div className="flex items-start gap-3">
                                <span className="text-2xl flex-shrink-0">
                                  {rule.severity === 'critical' ? '🔴' :
                                   rule.severity === 'high' ?  '🟠' :
                                   rule.severity === 'medium' ? '🟡' :  '🔵'}
                                </span>
                                <div className="flex-1">
                                  <p className="text-white font-bold mb-1">{rule.rule}</p>
                                  <p className="text-gray-400 text-sm mb-2">{rule.details}</p>
                                  <span className="inline-block bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full text-xs font-bold">
                                    +{rule.points} points
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Approval Required */}
                    {selectedTransaction.riskAnalysis.approvalRequired && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-blue-500/30">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <Shield className="text-blue-400" size={24} />
                          Approval Requirements
                        </h3>
                        <div className={`rounded-lg p-5 border ${
                          selectedTransaction.riskAnalysis.approvalRequired. enhanced
                            ? 'border-orange-500/50 bg-orange-900/20'
                            : 'border-blue-500/50 bg-blue-900/20'
                        }`}>
                          <p className="text-2xl font-black text-white mb-3">
                            {selectedTransaction.riskAnalysis.approvalRequired.level}
                          </p>
                          <div className="space-y-2">
                            {selectedTransaction. riskAnalysis.approvalRequired.enhanced && (
                              <p className="text-orange-300 font-bold flex items-center gap-2">
                                <AlertTriangle size={16} />
                                Enhanced Review Required
                              </p>
                            )}
                            {selectedTransaction.riskAnalysis.approvalRequired. dualSignature && (
                              <p className="text-red-300 font-bold flex items-center gap-2">
                                <Flag size={16} />
                                Dual Signature Required
                              </p>
                            )}
                            {selectedTransaction.riskAnalysis.approvalRequired.boardNotification && (
                              <p className="text-red-300 font-bold flex items-center gap-2">
                                <AlertTriangle size={16} />
                                Board Notification Required
                              </p>
                            )}
                          </div>
                          <p className="text-gray-300 text-sm mt-4">
                            {selectedTransaction.riskAnalysis.approvalRequired.notes}
                          </p>
                        </div>
                      </div>
                    )}
                    {/* Action Items */}
                    {selectedTransaction.riskAnalysis.actionItems?.length > 0 && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-white/10">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <CheckCircle className="text-cyan-400" size={24} />
                          Action Items
                        </h3>
                        <div className="space-y-3">
                          {selectedTransaction.riskAnalysis.actionItems.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-3 glass rounded-lg p-4 border border-white/10">
                              <span className={`px-3 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
                                item.priority === 'IMMEDIATE' ? 'bg-red-500 text-white' :
                                item.priority === 'HIGH' ? 'bg-orange-500 text-white' :
                                item.priority === 'MEDIUM' ? 'bg-yellow-500 text-gray-900' : 
                                item.priority === 'LOW' ?  'bg-blue-500 text-white' : 
                                'bg-gray-500 text-white'
                              }`}>
                                {item.priority}
                              </span>
                              <p className="text-gray-300 flex-1">{item. action}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Recommendations */}
                    {selectedTransaction.riskAnalysis.recommendations?. length > 0 && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-white/10">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          💡 Recommendations
                        </h3>
                        <ul className="space-y-3">
                          {selectedTransaction. riskAnalysis.recommendations.map((rec, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-gray-300">
                              <span className="text-blue-400 font-bold mt-1">→</span>
                              <span>{rec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {/* Review Checklist */}
                    {selectedTransaction.riskAnalysis. reviewChecklist?.length > 0 && (
                      <div className="glass rounded-2xl shadow-2xl p-6 border border-white/10">
                        <h3 className="text-xl font-black text-white mb-4 flex items-center gap-2">
                          <FileText className="text-indigo-400" size={24} />
                          Review Checklist
                        </h3>
                        <div className="space-y-2">
                          {selectedTransaction. riskAnalysis.reviewChecklist.map((item, idx) => (
                            <div
                              key={idx}
                              className={`flex items-center gap-3 p-3 rounded-lg ${
                                item.critical ? 'bg-red-900/20 border border-red-500/50' :  'bg-gray-800/50'
                              }`}
                            >
                              <CheckCircle
                                size={18}
                                className={item.critical ? 'text-red-400' : 'text-gray-400'} 
                              />
                              <span className={`flex-1 text-sm ${item.critical ? 'text-red-200 font-bold' : 'text-gray-300'}`}>
                                {item.item}
                              </span>
                              {item.required && (
                                <span className="text-xs text-orange-400 font-bold">REQUIRED</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
export default InvestigationMode;