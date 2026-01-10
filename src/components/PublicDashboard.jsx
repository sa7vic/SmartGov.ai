import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, AlertTriangle, DollarSign, FileText, Award, Crown, PieChart as PieChartIcon, BarChart3 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
function PublicDashboard({ transactions, departments }) {
  const totalSpending = transactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const highRiskCount = transactions.filter(t => t.riskAnalysis?.level === 'HIGH').length;
  const mediumRiskCount = transactions.filter(t => t.riskAnalysis?.level === 'MEDIUM').length;
  const lowRiskCount = transactions.filter(t => t.riskAnalysis?. level === 'LOW').length;
  const recentHighRisk = transactions
    .filter(t => t. riskAnalysis?.level === 'HIGH')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
  const departmentSpending = departments.map(dept => {
    const deptTransactions = transactions.filter(t =>
      t.department_id === dept.id || t.departments?.id === dept.id
    );
    const total = deptTransactions.reduce((sum, t) => sum + parseFloat(t.amount || 0), 0);
    const highRisk = deptTransactions. filter(t => t.riskAnalysis?.level === 'HIGH').length;
    return {
      name: dept.name,
      code: dept.code,
      total,
      highRisk,
      transactions: deptTransactions.length,
      budget: dept.budget
    };
  })
  .filter(d => d.transactions > 0)
  .sort((a, b) => b.total - a.total);
  const riskDistribution = [
    { name: 'High Risk', value: highRiskCount, color: '#ef4444' },
    { name: 'Medium Risk', value:  mediumRiskCount, color:  '#f97316' },
    { name:  'Low Risk', value: lowRiskCount, color: '#22c55e' }
  ];
  const departmentChartData = departmentSpending. slice(0, 6).map(d => ({
    name: d. code || d.name. substring(0, 10),
    spending: d.total / 1000,
    highRisk: d.highRisk
  }));
  const monthlyData = transactions.reduce((acc, t) => {
    const month = new Date(t.date).toLocaleString('default', { month: 'short' });
    if (!acc[month]) {
      acc[month] = { month, amount: 0, count: 0 };
    }
    acc[month].amount += parseFloat(t.amount);
    acc[month].count += 1;
    return acc;
  }, {});
  const trendData = Object.values(monthlyData).map(d => ({
    month: d. month,
    spending: d.amount / 1000
  }));
  const containerVariants = {
    hidden:  { opacity: 0 },
    visible: {
      opacity:  1,
      transition: { staggerChildren: 0.1 }
    }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };
  return (
    <div className="space-y-8">
      {/* Hero Stats */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          variants={itemVariants}
          whileHover={{ scale: 1.05, y: -5 }}
          className="relative overflow-hidden glass-gold rounded-2xl shadow-2xl p-6 border border-yellow-500/30"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-3 rounded-xl shadow-lg"
              >
                <DollarSign size={28} className="text-gray-900" />
              </motion.div>
              <Crown className="text-yellow-500/50" size={24} />
            </div>
            <p className="text-yellow-500 text-sm font-bold uppercase tracking-wide">Total Spending</p>
            <p className="text-4xl font-black text-white mt-2">
              ${(totalSpending / 1000000).toFixed(1)}M
            </p>
            <p className="text-gray-400 text-xs mt-2 font-semibold">{transactions.length} transactions</p>
          </div>
        </motion.div>
        <motion.div
          variants={itemVariants}
          whileHover={{ scale: 1.05, y: -5 }}
          className="relative overflow-hidden glass rounded-2xl shadow-2xl p-6 border border-red-500/30"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="bg-gradient-to-br from-red-500 to-red-600 p-3 rounded-xl shadow-lg"
              >
                <AlertTriangle size={28} className="text-white" />
              </motion.div>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="bg-red-500/20 px-3 py-1 rounded-full border border-red-500/50"
              >
                <p className="text-red-400 text-xs font-bold">URGENT</p>
              </motion.div>
            </div>
            <p className="text-red-400 text-sm font-bold uppercase tracking-wide">High Risk</p>
            <p className="text-4xl font-black text-white mt-2">{highRiskCount}</p>
            <p className="text-gray-400 text-xs mt-2 font-semibold">Requires immediate review</p>
          </div>
        </motion.div>
        <motion.div
          variants={itemVariants}
          whileHover={{ scale: 1.05, y: -5 }}
          className="relative overflow-hidden glass rounded-2xl shadow-2xl p-6 border border-orange-500/30"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="bg-gradient-to-br from-orange-500 to-orange-600 p-3 rounded-xl shadow-lg"
              >
                <AlertTriangle size={28} className="text-white" />
              </motion.div>
            </div>
            <p className="text-orange-400 text-sm font-bold uppercase tracking-wide">Medium Risk</p>
            <p className="text-4xl font-black text-white mt-2">{mediumRiskCount}</p>
            <p className="text-gray-400 text-xs mt-2 font-semibold">Monitor closely</p>
          </div>
        </motion.div>
        <motion.div
          variants={itemVariants}
          whileHover={{ scale: 1.05, y: -5 }}
          className="relative overflow-hidden glass rounded-2xl shadow-2xl p-6 border border-green-500/30"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-xl shadow-lg"
              >
                <Award size={28} className="text-white" />
              </motion.div>
            </div>
            <p className="text-green-400 text-sm font-bold uppercase tracking-wide">Low Risk</p>
            <p className="text-4xl font-black text-white mt-2">{lowRiskCount}</p>
            <p className="text-gray-400 text-xs mt-2 font-semibold">Normal activity</p>
          </div>
        </motion.div>
      </motion.div>
      {/* Charts Section */}
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay:  0.4 }}
      >
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
        >
          <h3 className="text-2xl font-black text-white mb-4 flex items-center gap-3">
            <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-2 rounded-xl">
              <PieChartIcon size={24} />
            </div>
            Risk Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={riskDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {riskDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1f2937',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div
          whileHover={{ scale: 1.02 }}
          className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
        >
          <h3 className="text-2xl font-black text-white mb-4 flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2 rounded-xl">
              <BarChart3 size={24} />
            </div>
            Top Departments
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={departmentChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor:  '#1f2937',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar dataKey="spending" fill="#eab308" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </motion.div>
      {/* Spending Trend */}
      <motion.div
        initial={{ opacity: 0, y:  20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        whileHover={{ scale: 1.01 }}
        className="glass rounded-2xl shadow-2xl p-6 border border-white/10"
      >
        <h3 className="text-2xl font-black text-white mb-4 flex items-center gap-3">
          <div className="bg-gradient-to-br from-cyan-500 to-cyan-600 p-2 rounded-xl">
            <TrendingUp size={24} />
          </div>
          Spending Trend
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis dataKey="month" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1f2937',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Line type="monotone" dataKey="spending" stroke="#06b6d4" strokeWidth={3} dot={{ fill: '#06b6d4', r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
      {/* Recent High Risk Alerts */}
      {recentHighRisk.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay:  0.6 }}
          className="glass rounded-2xl shadow-2xl p-8 border border-red-500/20"
        >
          <h3 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
            <div className="bg-gradient-to-br from-red-500 to-red-600 p-3 rounded-xl shadow-lg">
              <AlertTriangle size={28} />
            </div>
            Recent High-Risk Alerts
          </h3>
          <div className="space-y-4">
            {recentHighRisk.map((transaction, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x:  0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.02, x: 5 }}
                className="glass rounded-2xl p-6 border border-red-500/20"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                        #{index + 1}
                      </span>
                      <p className="font-black text-xl text-white">{transaction.vendors?. name || 'Unknown Vendor'}</p>
                    </div>
                    <p className="text-gray-400 leading-relaxed mb-3">{transaction.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="bg-blue-500/20 px-3 py-1 rounded-full text-blue-400 font-semibold border border-blue-500/30">
                        {transaction.departments?.name}
                      </span>
                      <span className="font-medium">
                        {new Date(transaction.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black bg-gradient-to-r from-yellow-400 to-yellow-500 bg-clip-text text-transparent mb-2">
                      ${parseFloat(transaction.amount).toLocaleString()}
                    </p>
                    <span className="inline-block bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg">
                      Risk:  {transaction.riskAnalysis. score}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
      {/* Department Spending */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity:  1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="glass rounded-2xl shadow-2xl p-8 border border-yellow-500/20"
      >
        <h3 className="text-3xl font-black text-white mb-6 flex items-center gap-3">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl shadow-lg">
            <TrendingUp size={28} />
          </div>
          Spending by Department
        </h3>
        {departmentSpending.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="text-gray-600 mx-auto mb-4" size={48} />
            <p className="text-gray-500 text-lg">No department data available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {departmentSpending.map((dept, index) => {
              const budgetUsed = dept.budget ?  ((dept.total / dept.budget) * 100).toFixed(1) : 0;
              const isOverBudget = budgetUsed > 90;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  className="glass rounded-2xl p-6 border border-white/10"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-black text-xl text-white">{dept.name}</h4>
                      <p className="text-xs text-gray-400 mt-1 bg-blue-500/20 px-3 py-1 rounded-full inline-block font-semibold border border-blue-500/30">
                        {dept.code}
                      </p>
                    </div>
                    <p className="text-2xl font-black bg-gradient-to-r from-yellow-400 to-yellow-500 bg-clip-text text-transparent">
                      ${(dept.total / 1000).toFixed(0)}K
                    </p>
                  </div>
                  {dept.budget && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-gray-400 mb-2">
                        <span className="font-semibold">Budget Usage</span>
                        <span className={`font-bold ${isOverBudget ? 'text-red-400' : 'text-green-400'}`}>
                          {budgetUsed}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden border border-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(budgetUsed, 100)}%` }}
                          transition={{ duration: 1, delay: 1 + index * 0.1 }}
                          className={`h-3 rounded-full ${
                            isOverBudget
                              ? 'bg-gradient-to-r from-red-500 to-red-600'
                              : budgetUsed > 70
                                ? 'bg-gradient-to-r from-orange-500 to-orange-600'
                                : 'bg-gradient-to-r from-green-500 to-green-600'
                          }`}
                        ></motion.div>
                      </div>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-4 border-t border-white/10">
                    <span className="text-sm text-gray-400 font-semibold">{dept.transactions} transactions</span>
                    {dept.highRisk > 0 && (
                      <motion.span
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg"
                      >
                        {dept.highRisk} high risk
                      </motion.span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
export default PublicDashboard;