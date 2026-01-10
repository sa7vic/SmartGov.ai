import React from 'react';
import { Shield, Eye, FileText, TrendingUp, Users, Target, Zap, Lock } from 'lucide-react';
function HowItWorks() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden glass rounded-2xl shadow-2xl p-12 border border-blue-500/30">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full -mr-48 -mt-48"></div>
        <div className="relative">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-2xl shadow-lg">
              <Shield size={48} className="text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-black text-white">About SmartGov. ai</h1>
              <p className="text-xl text-gray-400 mt-2 font-semibold">Transparent Government Intelligence</p>
            </div>
          </div>
          <p className="text-lg text-gray-300 leading-relaxed max-w-3xl">
            Fighting corruption through explainable, rule-based analysis of public spending.  Every decision is transparent, auditable, and defensible.
          </p>
        </div>
      </div>
      {/* How It Works */}
      <div className="glass rounded-2xl shadow-2xl p-8 border border-white/10">
        <h2 className="text-3xl font-black text-white mb-8 flex items-center gap-3">
          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-3 rounded-xl">
            <Zap size={28} className="text-gray-900" />
          </div>
          How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass rounded-2xl p-6 border border-blue-500/30 hover:bg-white/10 transition">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg">
              <span className="text-3xl font-black text-white">1</span>
            </div>
            <h3 className="text-xl font-black text-white mb-3">Collect Data</h3>
            <p className="text-gray-400 leading-relaxed">
              Upload or sync government transaction data from your financial systems.  Support for CSV, API, and real-time feeds.
            </p>
          </div>
          <div className="glass rounded-2xl p-6 border border-yellow-500/30 hover:bg-white/10 transition">
            <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg">
              <span className="text-3xl font-black text-gray-900">2</span>
            </div>
            <h3 className="text-xl font-black text-white mb-3">Analyze Patterns</h3>
            <p className="text-gray-400 leading-relaxed">
              Rule-based engine checks for unusual amounts, timing, vendor patterns, and red flags using transparent algorithms.
            </p>
          </div>
          <div className="glass rounded-2xl p-6 border border-green-500/30 hover:bg-white/10 transition">
            <div className="bg-gradient-to-br from-green-500 to-green-600 w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-lg">
              <span className="text-3xl font-black text-white">3</span>
            </div>
            <h3 className="text-xl font-black text-white mb-3">Get Alerts</h3>
            <p className="text-gray-400 leading-relaxed">
              Review flagged transactions with clear risk scores and human-readable explanations. Every score is defensible in court. 
            </p>
          </div>
        </div>
      </div>
      {/* Core Principles */}
      <div className="glass rounded-2xl shadow-2xl p-8 border border-white/10">
        <h2 className="text-3xl font-black text-white mb-8 flex items-center gap-3">
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-xl">
            <Target size={28} />
          </div>
          Core Principles
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex gap-4">
            <div className="bg-green-500/20 p-3 rounded-xl border border-green-500/50 h-fit">
              <Eye className="text-green-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">Transparent</h3>
              <p className="text-gray-400">All rules are visible and documented.  No hidden algorithms or black-box decisions.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-blue-500/20 p-3 rounded-xl border border-blue-500/50 h-fit">
              <FileText className="text-blue-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">Explainable</h3>
              <p className="text-gray-400">Every score includes human-readable reasons.  Auditors can defend findings in court. </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-purple-500/20 p-3 rounded-xl border border-purple-500/50 h-fit">
              <Lock className="text-purple-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">Deterministic</h3>
              <p className="text-gray-400">Same input always produces same output. Rules are stable and predictable.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="bg-yellow-500/20 p-3 rounded-xl border border-yellow-500/50 h-fit">
              <TrendingUp className="text-yellow-400" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-black text-white mb-2">Auditable</h3>
              <p className="text-gray-400">Full audit trail of all decisions.  Citizens can verify the logic themselves.</p>
            </div>
          </div>
        </div>
      </div>
      {/* Built For */}
      <div className="glass rounded-2xl shadow-2xl p-8 border border-white/10">
        <h2 className="text-3xl font-black text-white mb-8 flex items-center gap-3">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-3 rounded-xl">
            <Users size={28} />
          </div>
          Built For
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass rounded-2xl p-6 border border-blue-500/30 text-center hover:bg-white/10 transition">
            <div className="text-5xl mb-3">🏛️</div>
            <h3 className="font-black text-white text-lg">Government Auditors</h3>
            <p className="text-gray-400 text-sm mt-2">Professional audit tools</p>
          </div>
          <div className="glass rounded-2xl p-6 border border-green-500/30 text-center hover:bg-white/10 transition">
            <div className="text-5xl mb-3">👥</div>
            <h3 className="font-black text-white text-lg">Public Citizens</h3>
            <p className="text-gray-400 text-sm mt-2">Transparency for all</p>
          </div>
          <div className="glass rounded-2xl p-6 border border-purple-500/30 text-center hover:bg-white/10 transition">
            <div className="text-5xl mb-3">📊</div>
            <h3 className="font-black text-white text-lg">Transparency Advocates</h3>
            <p className="text-gray-400 text-sm mt-2">Open government data</p>
          </div>
          <div className="glass rounded-2xl p-6 border border-red-500/30 text-center hover:bg-white/10 transition">
            <div className="text-5xl mb-3">🔍</div>
            <h3 className="font-black text-white text-lg">Fraud Investigators</h3>
            <p className="text-gray-400 text-sm mt-2">Detect anomalies fast</p>
          </div>
        </div>
      </div>
    </div>
  );
}
export default HowItWorks;