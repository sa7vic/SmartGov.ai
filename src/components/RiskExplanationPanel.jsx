import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Info, ShieldAlert } from 'lucide-react';
function RiskExplanationPanel({ transaction, riskAnalysis }) {
  if (!transaction || !riskAnalysis) {
    return null;
  }
  const getRiskColor = (level) => {
    switch(level) {
      case 'HIGH': return 'from-red-500 to-red-600';
      case 'MEDIUM': return 'from-orange-500 to-orange-600';
      case 'LOW': return 'from-green-500 to-green-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };
  const getRiskIcon = (level) => {
    switch(level) {
      case 'HIGH': return <ShieldAlert size={32} />;
      case 'MEDIUM': return <AlertTriangle size={32} />;
      case 'LOW': return <CheckCircle size={32} />;
      default: return <Info size={32} />;
    }
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
    >
      <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
        <AlertTriangle className="text-yellow-500" size={24} />
        Risk Explanation
      </h3>
      {/* Risk Level Display */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className={`bg-gradient-to-r ${getRiskColor(riskAnalysis. level)} rounded-2xl p-6 text-white mb-6 shadow-2xl`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {getRiskIcon(riskAnalysis.level)}
            <div>
              <p className="text-sm font-semibold opacity-90">Risk Assessment</p>
              <p className="text-3xl font-black">{riskAnalysis.level} RISK</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-semibold opacity-90">Risk Score</p>
            <p className="text-5xl font-black">{riskAnalysis.score}</p>
          </div>
        </div>
      </motion.div>
      {/* Risk Factors */}
      {riskAnalysis.triggeredRules && riskAnalysis.triggeredRules. length > 0 && (
        <div className="mb-6">
          <h4 className="font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="text-red-400" size={20} />
            Risk Factors Detected ({riskAnalysis.triggeredRules.length})
          </h4>
          <div className="space-y-3">
            {riskAnalysis. triggeredRules.map((rule, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity:  1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 5 }}
                className="glass rounded-xl p-4 border border-red-500/30"
              >
                <div className="flex items-start gap-3">
                  <span className="inline-block w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></span>
                  <div className="flex-1">
                    <p className="text-white font-semibold mb-1">{rule.rule}</p>
                    {rule.details && (
                      <p className="text-sm text-gray-400">{rule.details}</p>
                    )}
                  </div>
                  <span className="bg-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs font-bold border border-red-500/50">
                    +{rule.points || 0} pts
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
      {/* Transaction Details */}
      <div className="glass rounded-xl p-6 border border-white/10">
        <h4 className="font-bold text-white mb-4 flex items-center gap-2">
          <Info className="text-blue-400" size={20} />
          Transaction Details
        </h4>
        <dl className="space-y-3">
          <div className="flex justify-between py-2 border-b border-white/5">
            <dt className="text-gray-400 font-semibold">Vendor</dt>
            <dd className="text-white font-bold">{transaction.vendors?. name || 'Unknown'}</dd>
          </div>
          <div className="flex justify-between py-2 border-b border-white/5">
            <dt className="text-gray-400 font-semibold">Department</dt>
            <dd className="text-white font-bold">{transaction.departments?. name || 'Unknown'}</dd>
          </div>
          <div className="flex justify-between py-2 border-b border-white/5">
            <dt className="text-gray-400 font-semibold">Amount</dt>
            <dd className="text-yellow-400 font-black text-xl">
              ${parseFloat(transaction. amount).toLocaleString()}
            </dd>
          </div>
          <div className="flex justify-between py-2 border-b border-white/5">
            <dt className="text-gray-400 font-semibold">Date</dt>
            <dd className="text-white font-bold">
              {new Date(transaction. date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </dd>
          </div>
          {transaction.description && (
            <div className="pt-2">
              <dt className="text-gray-400 font-semibold mb-2">Description</dt>
              <dd className="text-white bg-gray-800/50 rounded-lg p-3 text-sm">
                {transaction.description}
              </dd>
            </div>
          )}
        </dl>
      </div>
      {/* Recommendation */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className={`mt-6 rounded-xl p-4 border ${
          riskAnalysis.level === 'HIGH'
            ? 'bg-red-900/20 border-red-500/50'
            : riskAnalysis. level === 'MEDIUM'
              ? 'bg-orange-900/20 border-orange-500/50'
              : 'bg-green-900/20 border-green-500/50'
        }`}
      >
        <h4 className="font-bold text-white mb-2 flex items-center gap-2">
          {getRiskIcon(riskAnalysis.level)}
          Recommended Action
        </h4>
        <p className="text-sm text-gray-300 leading-relaxed">
          {riskAnalysis.level === 'HIGH'
            ? '⚠️ This transaction requires immediate supervisor review and approval. Additional documentation should be requested before processing.'
            : riskAnalysis.level === 'MEDIUM'
              ? '⚡ This transaction should be reviewed with additional scrutiny. Request supporting documentation and verify vendor information.'
              : '✅ This transaction appears normal and can proceed through standard approval workflows without additional review.'}
        </p>
      </motion.div>
    </motion.div>
  );
}
export default RiskExplanationPanel;