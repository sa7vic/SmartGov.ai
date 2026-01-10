import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Play, RotateCcw, AlertTriangle, Building2, DollarSign,
  Users, Search, TrendingUp, CheckCircle, Info, XCircle, ArrowRight,
  Shield, Flag, Award
} from 'lucide-react';
import { calculateRiskScore } from '../engine/riskEngine';
function WhatIfSimulator({ transactions }) {
  const [amount, setAmount] = useState(50000);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedVendor, setSelectedVendor] = useState('');
  const [vendorSearch, setVendorSearch] = useState('');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const departments = useMemo(() => {
    const set = new Set();
    transactions.forEach(t => t.departments?.name && set.add(t.departments. name));
    return Array.from(set).sort();
  }, [transactions]);
  const vendorProfiles = useMemo(() => {
    const map = {};
    transactions.forEach(t => {
      const name = t.vendors?.name;
      if (! name) return;
      if (!map[name]) {
        map[name] = {
          name,
          departments: new Set(),
          transactions: [],
          maxRisk: 0,
          highCount: 0,
          criticalCount: 0,
          mediumCount: 0,
          totalAmount: 0
        };
      }
      const v = map[name];
      v.departments.add(t.departments?. name);
      v.transactions. push(t);
      v.totalAmount += parseFloat(t.amount || 0);
      const risk = t.riskAnalysis?.score || 0;
      if (risk > v.maxRisk) v.maxRisk = risk;
      const level = t.riskAnalysis?.level;
      if (level === 'CRITICAL') v.criticalCount++;
      if (level === 'HIGH') v.highCount++;
      if (level === 'MEDIUM') v.mediumCount++;
    });
    Object.values(map).forEach(v => {
      v.riskLevel = v.criticalCount > 0 ? 'CRITICAL' :
                    v.highCount > 0 ? 'HIGH' :
                    v.mediumCount > 0 ? 'MEDIUM' : 'LOW';
    });
    return map;
  }, [transactions]);
  const availableVendors = useMemo(() => {
    if (!selectedDepartment) return [];
    return Object.values(vendorProfiles)
      .filter(v => v.departments.has(selectedDepartment))
      .sort((a, b) => b.maxRisk - a.maxRisk);
  }, [vendorProfiles, selectedDepartment]);
  const filteredVendors = useMemo(() => {
    if (!vendorSearch. trim()) return availableVendors;
    const s = vendorSearch.toLowerCase();
    return availableVendors. filter(v => v.name.toLowerCase().includes(s));
  }, [availableVendors, vendorSearch]);
  const selectedVendorData = vendorProfiles[selectedVendor];
  const calculateRisk = async () => {
    if (!amount || ! selectedDepartment || !selectedVendor) {
      alert('⚠️ Please fill all required fields');
      return;
    }
    setIsCalculating(true);
    await new Promise(r => setTimeout(r, 800));
    const txn = {
      id: 'sim-' + Date.now(),
      amount,
      description:  description || 'Simulated transaction',
      date: new Date().toISOString(),
      vendors: { name: selectedVendor },
      departments: { name:  selectedDepartment }
    };
    const analysis = calculateRiskScore(txn, transactions);
    setResult({ transaction: txn, analysis, vendorHistory: selectedVendorData });
    setIsCalculating(false);
  };
  const reset = () => {
    setAmount(50000);
    setSelectedDepartment('');
    setSelectedVendor('');
    setVendorSearch('');
    setDescription('');
    setResult(null);
  };
  const getRiskColor = (level) => {
    if (level === 'CRITICAL') return 'from-red-600 to-red-700';
    if (level === 'HIGH') return 'from-red-500 to-red-600';
    if (level === 'MEDIUM') return 'from-orange-500 to-orange-600';
    if (level === 'LOW') return 'from-blue-500 to-blue-600';
    return 'from-green-500 to-green-600';
  };
  const getRiskBadge = (level) => {
    if (level === 'CRITICAL') return 'bg-red-950/70 text-red-300 border-red-400/50';
    if (level === 'HIGH') return 'bg-red-900/50 text-red-400 border-red-500/50';
    if (level === 'MEDIUM') return 'bg-orange-900/50 text-orange-400 border-orange-500/50';
    if (level === 'LOW') return 'bg-blue-900/50 text-blue-400 border-blue-500/50';
    return 'bg-green-900/50 text-green-400 border-green-500/50';
  };
  const getRiskIcon = (score) => {
    if (score >= 80) return '🔴';
    if (score >= 60) return '🟠';
    if (score >= 35) return '🟡';
    if (score >= 15) return '🔵';
    return '🟢';
  };
  const sliderPercent = ((amount - 1000) / (500000 - 1000)) * 100;
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/*HEADER*/}
      <motion.div
        initial={{ opacity:  0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl shadow-2xl p-8 border border-white/10"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-yellow-500 to-orange-600 p-4 rounded-2xl shadow-lg">
              <Zap size={36} className="text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-black text-white bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                What-If Simulator
              </h1>
              <p className="text-gray-400 mt-2 text-lg">Test transactions before they happen - predict risk in real-time</p>
            </div>
          </div>
          {result && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale:  0.95 }}
              onClick={reset}
              className="glass rounded-xl px-5 py-3 border border-white/10 hover:bg-white/10 transition flex items-center gap-2 text-gray-300 hover:text-white font-bold"
            >
              <RotateCcw size={20} />
              New Test
            </motion.button>
          )}
        </div>
      </motion.div>
      {/*MAINPANEL*/}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/*LEFTINPUTS*/}
        <div className="lg:col-span-3 space-y-6">
          {/*AMOUNT*/}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
          >
            <div className="flex items-center justify-between mb-6">
              <label className="text-sm font-black text-gray-300 uppercase tracking-wider flex items-center gap-2">
                <DollarSign size={18} className="text-yellow-500" />
                Transaction Amount
              </label>
              <div className="text-right">
                <div className="text-yellow-400 text-4xl font-black tabular-nums">
                  ${amount.toLocaleString()}
                </div>
              </div>
            </div>
            {/*BEAUTIFULSLIDER*/}
            <div className="relative mb-6">
              <div className="h-3 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-orange-500 rounded-full"
                  style={{ width: `${sliderPercent}%` }}
                  initial={{ width:  0 }}
                  animate={{ width: `${sliderPercent}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
              <input
                type="range"
                min="1000"
                max="500000"
                step="1000"
                value={amount}
                onChange={(e) => setAmount(parseInt(e.target.value))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
              />
              <div className="flex justify-between mt-2 text-xs text-gray-500 font-bold">
                <span>$1K</span>
                <span>$125K</span>
                <span>$250K</span>
                <span>$500K</span>
              </div>
            </div>
            {/*QUICKAMOUNTS*/}
            <div className="grid grid-cols-5 gap-2">
              {[5000, 25000, 50000, 100000, 250000].map(amt => (
                <motion.button
                  key={amt}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setAmount(amt)}
                  className={`px-2 py-2 rounded-lg text-sm font-bold transition shadow-lg ${
                    amount === amt
                      ? 'bg-yellow-500 text-gray-900'
                      : 'glass border border-white/10 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  ${amt / 1000}K
                </motion.button>
              ))}
            </div>
          </motion.div>
          {/*DEPARTMENT*/}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
          >
            <label className="text-sm font-black text-gray-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Building2 size={18} className="text-blue-500" />
              Department
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => {
                setSelectedDepartment(e.target.value);
                setSelectedVendor('');
                setVendorSearch('');
                setResult(null);
              }}
              className="w-full bg-gray-800/50 border border-white/10 rounded-xl px-4 py-4 text-white text-lg font-bold focus:outline-none focus:border-blue-500/50 transition cursor-pointer"
            >
              <option value="">Choose department...</option>
              {departments. map((d, i) => (
                <option key={i} value={d}>{d}</option>
              ))}
            </select>
          </motion.div>
          {/*VENDOR*/}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay:  0.2 }}
            className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
          >
            <label className="text-sm font-black text-gray-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Users size={18} className="text-purple-500" />
              Vendor {availableVendors.length > 0 && (
                <span className="text-xs font-normal text-gray-500">({availableVendors.length} available)</span>
              )}
            </label>
            {! selectedDepartment ?  (
              <div className="text-center py-12">
                <Building2 className="text-gray-600 mx-auto mb-3" size={56} />
                <p className="text-gray-400 font-bold">Select department first</p>
              </div>
            ) : (
              <>
                <div className="relative mb-4">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={vendorSearch}
                    onChange={(e) => setVendorSearch(e.target.value)}
                    placeholder="Search vendors..."
                    className="w-full bg-gray-800/50 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white focus:outline-none focus:border-purple-500/50 transition"
                  />
                </div>
                <div className="bg-gray-800/30 border border-white/10 rounded-xl max-h-80 overflow-y-auto divide-y divide-white/5">
                  {filteredVendors.length === 0 ? (
                    <div className="p-8 text-center text-gray-400">No vendors found</div>
                  ) : (
                    filteredVendors.map((v) => (
                      <motion.button
                        key={v.name}
                        whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
                        onClick={() => {
                          setSelectedVendor(v.name);
                          setResult(null);
                        }}
                        className={`w-full text-left p-4 transition ${
                          selectedVendor === v.name ?  'bg-purple-500/20' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xl">{getRiskIcon(v.maxRisk)}</span>
                              <p className="font-bold text-white text-base">{v.name}</p>
                              {selectedVendor === v.name && (
                                <CheckCircle className="text-purple-400" size={18} />
                              )}
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-400">
                              <span>{v.transactions.length} txns</span>
                              <span>•</span>
                              <span>Max:  {v.maxRisk}</span>
                              {v.criticalCount > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="text-red-500 font-bold">{v.criticalCount}C</span>
                                </>
                              )}
                              {v.highCount > 0 && (
                                <>
                                  <span>•</span>
                                  <span className="text-red-400 font-bold">{v. highCount}H</span>
                                </>
                              )}
                            </div>
                          </div>
                          <span className={`px-2 py-1 text-xs font-bold rounded-full border ${getRiskBadge(v.riskLevel)}`}>
                            {v.riskLevel}
                          </span>
                        </div>
                      </motion.button>
                    ))
                  )}
                </div>
              </>
            )}
          </motion.div>
          {/*DESCRIPTION*/}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
          >
            <label className="block text-sm font-black text-gray-300 uppercase tracking-wider mb-4">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-gray-800/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500/50 transition resize-none"
              placeholder="e.g., Payment for consulting services..."
            />
            <p className="text-xs text-gray-500 mt-2">
              💡 Try keywords:  "urgent", "cash", "confidential", "offshore"
            </p>
          </motion.div>
          {/*BUTTON*/}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={calculateRisk}
            disabled={! amount || !selectedDepartment || !selectedVendor || isCalculating}
            className="w-full bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 text-white px-8 py-6 rounded-2xl font-black text-2xl shadow-2xl flex items-center justify-center gap-3 border-2 border-blue-400/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-700 disabled:to-gray-800 hover:shadow-blue-500/50 transition-all"
          >
            {isCalculating ? (
              <>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                  <Zap size={28} />
                </motion.div>
                Analyzing...
              </>
            ) : (
              <>
                <Play size={28} />
                Calculate Risk
                <ArrowRight size={28} />
              </>
            )}
          </motion.button>
        </div>
        {/*RIGHTRESULTS*/}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {! result ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity:  1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass rounded-2xl shadow-2xl p-8 border border-white/10 h-full flex flex-col items-center justify-center text-center"
              >
                <Zap className="text-gray-600 mb-4" size={72} />
                <h3 className="text-2xl font-black text-white mb-2">Ready to Test</h3>
                <p className="text-gray-400">Fill in the details and calculate risk score</p>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="glass rounded-2xl shadow-2xl p-8 border border-white/10"
              >
                {/*SCORE*/}
                <div className={`bg-gradient-to-br ${getRiskColor(result.analysis.level)} rounded-2xl p-8 text-white shadow-2xl mb-6`}>
                  <p className="text-sm font-bold opacity-80 mb-2 uppercase">Risk Level</p>
                  <p className="text-6xl font-black mb-3">{result.analysis.level}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xl font-bold">Score:  {result.analysis.score}/100</span>
                      {result.analysis.confidence && (
                        <p className="text-xs opacity-70 mt-1">
                          Confidence: {result.analysis.confidence. score}% ({result.analysis.confidence.level})
                        </p>
                      )}
                    </div>
                    <span className="text-8xl font-black opacity-20">{result.analysis.score}</span>
                  </div>
                </div>
                {/*STATS*/}
                {result.vendorHistory && (
                  <div className="glass rounded-xl p-4 border border-white/10 mb-4">
                    <p className="text-xs text-gray-400 mb-3 font-bold uppercase">Vendor History</p>
                    <div className="grid grid-cols-2 gap-3 text-center">
                      <div>
                        <p className="text-2xl font-black text-white">{result.vendorHistory.transactions.length}</p>
                        <p className="text-xs text-gray-400">Transactions</p>
                      </div>
                      <div>
                        <p className="text-2xl font-black text-red-400">
                          {result.vendorHistory.criticalCount + result.vendorHistory.highCount}
                        </p>
                        <p className="text-xs text-gray-400">High Risk</p>
                      </div>
                    </div>
                  </div>
                )}
                {/*RISKINDICATORS*/}
                <div className="space-y-3">
                  {result.analysis.summary?. criticalIssues > 0 && (
                    <div className="glass rounded-xl p-4 border border-red-500/50 bg-red-900/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Flag className="text-red-400" size={20} />
                          <p className="text-sm font-bold text-red-300">Critical Issues</p>
                        </div>
                        <p className="text-2xl font-black text-red-400">{result.analysis.summary.criticalIssues}</p>
                      </div>
                    </div>
                  )}
                  {result.analysis.summary?.warningCount > 0 && (
                    <div className="glass rounded-xl p-4 border border-orange-500/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="text-orange-400" size={20} />
                          <p className="text-sm font-bold text-orange-300">Warnings</p>
                        </div>
                        <p className="text-2xl font-black text-orange-400">{result.analysis.summary.warningCount}</p>
                      </div>
                    </div>
                  )}
                  {result.analysis.summary?.trustFactorCount > 0 && (
                    <div className="glass rounded-xl p-4 border border-green-500/30">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Award className="text-green-400" size={20} />
                          <p className="text-sm font-bold text-green-300">Trust Factors</p>
                        </div>
                        <p className="text-2xl font-black text-green-400">{result.analysis.summary.trustFactorCount}</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {/*DETAILEDRESULTS*/}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y:  20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            {/*REDFLAGS*/}
            {result.analysis.redFlags && result.analysis.redFlags.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-2xl shadow-2xl p-8 border border-red-500/30"
              >
                <h2 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                  <Flag className="text-red-400" size={32} />
                  Critical Red Flags
                </h2>
                <div className="space-y-4">
                  {result.analysis.redFlags.map((flag, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity:  0, x: -20 }}
                      animate={{ opacity:  1, x: 0 }}
                      transition={{ delay:  idx * 0.1 }}
                      className="glass rounded-xl p-6 border border-red-500/50 bg-red-900/20"
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-3xl flex-shrink-0">🚨</span>
                        <p className="text-red-200 font-bold text-lg">{flag}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            {/*WARNINGS*/}
            {result.analysis.warnings && result.analysis.warnings.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y:  0 }}
                transition={{ delay: 0.1 }}
                className="glass rounded-2xl shadow-2xl p-8 border border-orange-500/30"
              >
                <h2 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                  <AlertTriangle className="text-orange-400" size={32} />
                  Warnings
                </h2>
                <div className="space-y-4">
                  {result.analysis. warnings.map((warning, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="glass rounded-xl p-6 border border-orange-500/30"
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-3xl flex-shrink-0">⚠️</span>
                        <p className="text-orange-200 font-bold text-lg">{warning}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            {/*TRUSTFACTORS*/}
            {result.analysis. trustFactors && result.analysis. trustFactors.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl shadow-2xl p-8 border border-green-500/30"
              >
                <h2 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                  <Award className="text-green-400" size={32} />
                  Trust Factors
                </h2>
                <div className="space-y-4">
                  {result.analysis. trustFactors.map((factor, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="glass rounded-xl p-6 border border-green-500/30"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <span className="text-3xl flex-shrink-0">✅</span>
                          <div>
                            <p className="text-green-200 font-bold text-lg mb-1">{factor.factor}</p>
                            <p className="text-green-300/70 text-sm">{factor. details}</p>
                          </div>
                        </div>
                        <span className="text-green-400 font-black text-xl">{factor.adjustment}</span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
            {/*TRIGGEREDRULES*/}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity:  1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="glass rounded-2xl shadow-2xl p-8 border border-white/10"
            >
              <h2 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                <AlertTriangle className="text-yellow-400" size={32} />
                Detailed Risk Analysis
              </h2>
              {result.analysis.triggeredRules && result.analysis.triggeredRules.length > 0 ?  (
                <div className="space-y-4">
                  {result.analysis.triggeredRules.map((rule, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="glass rounded-xl p-6 border border-yellow-500/30"
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-3xl flex-shrink-0">
                          {rule.severity === 'critical' ? '🔴' : 
                           rule.severity === 'high' ? '🟠' :
                           rule.severity === 'medium' ? '🟡' : '🔵'}
                        </span>
                        <div className="flex-1">
                          <p className="text-white font-black text-lg mb-2">{rule.rule}</p>
                          <p className="text-gray-400 text-sm leading-relaxed mb-3">{rule.details}</p>
                          <span className="inline-block bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-xs font-bold">
                            +{rule.points} risk points
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="glass rounded-xl p-8 border border-green-500/30 text-center">
                  <CheckCircle className="text-green-400 mx-auto mb-3" size={56} />
                  <h3 className="text-xl font-black text-white mb-2">No Risk Factors Detected</h3>
                  <p className="text-gray-400">This transaction appears normal</p>
                </div>
              )}
            </motion.div>
            {/*APPROVAL&RECOMMENDATIONS*/}
            {result.analysis.approvalRequired && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass rounded-2xl shadow-2xl p-8 border border-white/10"
              >
                <h2 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
                  <Shield className="text-blue-400" size={32} />
                  Approval & Action Items
                </h2>
                <div className="space-y-6">
                  {/* Approval Level */}
                  <div className={`rounded-xl p-6 border-2 ${
                    result. analysis.approvalRequired. enhanced
                      ? 'bg-orange-900/20 border-orange-500/50'
                      : 'bg-blue-900/20 border-blue-500/50'
                  }`}>
                    <h3 className="font-black text-white text-xl mb-3">
                      📋 Approval Required
                    </h3>
                    <p className="text-2xl font-black text-white mb-4">
                      {result.analysis.approvalRequired.level}
                    </p>
                    {result.analysis.approvalRequired. enhanced && (
                      <p className="text-orange-300 font-bold mb-2">⚠️ Enhanced Review Required</p>
                    )}
                    {result.analysis.approvalRequired. dualSignature && (
                      <p className="text-red-300 font-bold mb-2">✍️ Dual Signature Required</p>
                    )}
                    {result.analysis.approvalRequired. boardNotification && (
                      <p className="text-red-300 font-bold mb-2">🔔 Board Notification Required</p>
                    )}
                    <p className="text-gray-300 text-sm mt-3">{result.analysis.approvalRequired.notes}</p>
                  </div>
                  {/* Action Items */}
                  {result.analysis.actionItems && result.analysis.actionItems.length > 0 && (
                    <div className="glass rounded-xl p-6 border border-white/10">
                      <h3 className="font-black text-white text-lg mb-4">Action Items</h3>
                      <div className="space-y-3">
                        {result.analysis. actionItems.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-3">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${
                              item.priority === 'IMMEDIATE' ? 'bg-red-500 text-white' :
                              item.priority === 'HIGH' ? 'bg-orange-500 text-white' :
                              item.priority === 'MEDIUM' ? 'bg-yellow-500 text-gray-900' : 
                              'bg-blue-500 text-white'
                            }`}>
                              {item.priority}
                            </span>
                            <p className="text-gray-300 flex-1">{item.action}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {/* Recommendations */}
                  {result.analysis.recommendations && result. analysis.recommendations.length > 0 && (
                    <div className="glass rounded-xl p-6 border border-white/10">
                      <h3 className="font-black text-white text-lg mb-4">💡 Recommendations</h3>
                      <ul className="space-y-2">
                        {result.analysis.recommendations.map((rec, idx) => (
                          <li key={idx} className="text-gray-300 flex items-start gap-2">
                            <span className="text-blue-400 mt-1">→</span>
                            <span>{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
            {/*FINALRECOMMENDATION*/}
            <div className={`rounded-2xl p-8 border-2 shadow-2xl ${
              result. analysis.level === 'CRITICAL' || result.analysis.level === 'HIGH'
                ? 'bg-red-900/20 border-red-500/50'
                : result.analysis.level === 'MEDIUM'
                  ? 'bg-orange-900/20 border-orange-500/50'
                  : 'bg-green-900/20 border-green-500/50'
            }`}>
              <h3 className="font-black text-white text-2xl mb-4 flex items-center gap-2">
                {result.analysis.level === 'CRITICAL' ? '🚨' :
                 result. analysis.level === 'HIGH' ? '🔴' :
                 result.analysis.level === 'MEDIUM' ? '⚠️' : '✅'}
                Final Recommendation
              </h3>
              <p className="text-gray-200 leading-relaxed text-lg">
                {result. analysis.level === 'CRITICAL'
                  ? '🛑 HALT PAYMENT IMMEDIATELY.  This transaction presents critical fraud risk indicators.  Requires investigation by fraud prevention team and CFO approval.'
                  : result.analysis.level === 'HIGH'
                    ? '⛔ DO NOT PROCEED without supervisor approval. Multiple high-risk indicators detected. Requires full documentation and verification.'
                    : result.analysis.level === 'MEDIUM'
                      ? '⚠️ Additional scrutiny required. Document justification, obtain secondary approval, verify vendor information.'
                      : result.analysis.level === 'LOW'
                        ? '✅ Transaction can proceed through standard approval process with routine verification.'
                        : '✅ Transaction appears normal with minimal risk.  Standard processing applies. '}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <style jsx>{`
        .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </div>
  );
}
export default WhatIfSimulator;