import React, { useState } from 'react';
import Papa from 'papaparse';
import { Upload, CheckCircle, AlertCircle, Download, Loader } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { calculateBatchRiskScores } from '../engine/riskEngine';
function CSVUpload() {
  const [file, setFile] = useState(null);
  const [data, setData] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [results, setResults] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };
  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e. target.files[0]);
    }
  };
  const handleFile = (file) => {
    if (! file.name.endsWith('.csv')) {
      alert('Please upload a CSV file');
      return;
    }
    setFile(file);
    setSavedSuccess(false);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setData(results.data);
      },
      error: (error) => {
        alert('Error parsing CSV:  ' + error.message);
      }
    });
  };
  const analyzeData = async () => {
    setAnalyzing(true);
    setTimeout(() => {
      const analyzed = data.map((row, index) => {
        const transaction = {
          id: index + 1,
          amount: parseFloat(row. amount || row.Amount || 0),
          description: row.description || row.Description || '',
          date: row.date || row.Date || new Date().toISOString(),
          vendors: { name: row.vendor || row. Vendor || 'Unknown' },
          departments: { name: row.department || row.Department || 'Unknown' }
        };
        return transaction;
      });
      const withRisk = calculateBatchRiskScores(analyzed);
      setResults(withRisk);
      setAnalyzing(false);
    }, 1500);
  };
  const saveToDatabase = async () => {
    setSaving(true);
    try {
      const uniqueDepts = [...new Set(data.map(r => r.department || r.Department))];
      const uniqueVendors = [...new Set(data.map(r => r.vendor || r.Vendor))];
      const deptMap = {};
      for (const deptName of uniqueDepts) {
        const { data: existing } = await supabase
          .from('departments')
          .select('id')
          .eq('name', deptName)
          .single();
        if (existing) {
          deptMap[deptName] = existing. id;
        } else {
          const { data:  newDept } = await supabase
            .from('departments')
            .insert([{
              name: deptName,
              code: deptName.substring(0, 3).toUpperCase(),
              budget: 1000000
            }])
            .select()
            .single();
          deptMap[deptName] = newDept.id;
        }
      }
      const vendorMap = {};
      for (const vendorName of uniqueVendors) {
        const { data: existing } = await supabase
          .from('vendors')
          .select('id')
          .eq('name', vendorName)
          .single();
        if (existing) {
          vendorMap[vendorName] = existing.id;
        } else {
          const { data: newVendor } = await supabase
            . from('vendors')
            .insert([{
              name: vendorName,
              category: 'General',
              registration_number: 'CSV-' + Math.random().toString(36).substr(2, 9)
            }])
            .select()
            .single();
          vendorMap[vendorName] = newVendor.id;
        }
      }
      const transactions = data.map(row => ({
        amount: parseFloat(row.amount || row.Amount || 0),
        description: row.description || row.Description || 'Uploaded transaction',
        date: row.date || row.Date || new Date().toISOString(),
        vendor_id: vendorMap[row. vendor || row.Vendor],
        department_id: deptMap[row.department || row. Department]
      }));
      const { error } = await supabase
        .from('transactions')
        .insert(transactions);
      if (error) throw error;
      setSavedSuccess(true);
      alert('✅ Data saved successfully!  Refresh the page to see updated dashboard.');
    } catch (error) {
      console.error('Error saving to database:', error);
      alert('❌ Error saving data:  ' + error.message);
    } finally {
      setSaving(false);
    }
  };
  const downloadResults = () => {
    const exportData = results.map(t => ({
      vendor: t.vendors?. name || 'Unknown',
      department: t.departments?.name || 'Unknown',
      amount:  t.amount,
      description: t.description,
      date: t.date,
      risk_score: t.riskAnalysis?.score || 0,
      risk_level: t. riskAnalysis?.level || 'LOW',
      risk_rules: t.riskAnalysis?. triggeredRules?. map(r => r.rule).join('; ') || 'None'
    }));
    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document. createElement('a');
    a.href = url;
    a. download = 'smartgov_audit_results.csv';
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
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="relative overflow-hidden glass rounded-2xl shadow-2xl p-8 border border-blue-500/30">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full -mr-32 -mt-32"></div>
        <div className="relative flex items-center gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-2xl shadow-lg">
            <Upload size={36} className="text-white" />
          </div>
          <div>
            <h2 className="text-4xl font-black text-white">Upload & Analyze</h2>
            <p className="text-lg text-gray-400 mt-1 font-semibold">Audit your transaction data in seconds</p>
          </div>
        </div>
      </div>
      {/* Upload Zone */}
      <div className="glass rounded-2xl shadow-2xl border-2 border-white/10 p-8">
        <div
          className={`border-3 border-dashed rounded-2xl p-16 text-center transition-all duration-300 ${
            dragActive
              ? 'border-yellow-500 bg-yellow-500/10 scale-105'
              : 'border-gray-600 bg-gray-800/30 hover:border-yellow-500/50 hover:bg-yellow-500/5'
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border border-yellow-500/50">
            <Upload className="text-yellow-500" size={40} />
          </div>
          <p className="text-xl font-semibold text-white mb-2">
            <label htmlFor="file-upload" className="text-yellow-500 hover:text-yellow-400 cursor-pointer underline decoration-2">
              Choose a file
            </label>
            {' '}or drag and drop
          </p>
          <p className="text-sm text-gray-400">CSV files only • Max 10MB</p>
          <input
            id="file-upload"
            name="file-upload"
            type="file"
            className="sr-only"
            accept=". csv"
            onChange={handleChange}
          />
        </div>
        {file && (
          <div className="mt-6 glass-gold rounded-2xl p-6 border border-yellow-500/30">
            <div className="flex items-start gap-4">
              <CheckCircle className="text-yellow-500 flex-shrink-0 mt-1" size={24} />
              <div className="flex-1">
                <p className="text-lg font-bold text-white">{file.name}</p>
                <p className="text-sm text-gray-400 mt-1">✓ {data.length} transactions detected</p>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={analyzeData}
                disabled={analyzing}
                className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 disabled:from-gray-700 disabled:to-gray-800 transition font-bold shadow-lg flex items-center justify-center gap-2 border border-blue-500/50"
              >
                {analyzing ? (
                  <>
                    <Loader className="animate-spin" size={20} />
                    Analyzing...
                  </>
                ) : (
                  'Analyze Risk'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="relative overflow-hidden glass rounded-2xl shadow-2xl p-6 border border-red-500/30">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full -mr-16 -mt-16"></div>
              <div className="relative">
                <p className="text-red-400 font-bold uppercase text-sm tracking-wide">High Risk</p>
                <p className="text-5xl font-black text-white mt-2">
                  {results.filter(r => r.riskAnalysis?.level === 'HIGH').length}
                </p>
                <p className="text-gray-400 mt-2 text-sm font-semibold">Requires immediate attention</p>
              </div>
            </div>
            <div className="relative overflow-hidden glass rounded-2xl shadow-2xl p-6 border border-orange-500/30">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16"></div>
              <div className="relative">
                <p className="text-orange-400 font-bold uppercase text-sm tracking-wide">Medium Risk</p>
                <p className="text-5xl font-black text-white mt-2">
                  {results.filter(r => r.riskAnalysis?.level === 'MEDIUM').length}
                </p>
                <p className="text-gray-400 mt-2 text-sm font-semibold">Monitor closely</p>
              </div>
            </div>
            <div className="relative overflow-hidden glass rounded-2xl shadow-2xl p-6 border border-green-500/30">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/10 rounded-full -mr-16 -mt-16"></div>
              <div className="relative">
                <p className="text-green-400 font-bold uppercase text-sm tracking-wide">Low Risk</p>
                <p className="text-5xl font-black text-white mt-2">
                  {results.filter(r => r. riskAnalysis?.level === 'LOW').length}
                </p>
                <p className="text-gray-400 mt-2 text-sm font-semibold">Normal transactions</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="glass rounded-2xl shadow-2xl border border-white/10 p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={saveToDatabase}
                disabled={saving || savedSuccess}
                className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-xl hover:from-green-700 hover:to-emerald-700 disabled:from-gray-700 disabled:to-gray-800 transition font-bold shadow-lg flex items-center justify-center gap-2 border border-green-500/50"
              >
                {saving ?  (
                  <>
                    <Loader className="animate-spin" size={20} />
                    Saving...
                  </>
                ) : savedSuccess ? (
                  <>
                    <CheckCircle size={20} />
                    Saved to Database
                  </>
                ) : (
                  <>
                    <Upload size={20} />
                    Save to Database
                  </>
                )}
              </button>
              <button
                onClick={downloadResults}
                className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-4 rounded-xl hover:from-blue-700 hover:to-cyan-700 transition font-bold shadow-lg flex items-center justify-center gap-2 border border-blue-500/50"
              >
                <Download size={20} />
                Download Report
              </button>
            </div>
            {savedSuccess && (
              <div className="mt-4 glass-gold rounded-xl p-4 flex items-center gap-3 border border-green-500/50">
                <CheckCircle className="text-green-400" size={24} />
                <p className="text-white font-semibold">
                  Data saved successfully!  Refresh the page to see updated dashboard.
                </p>
              </div>
            )}
          </div>
          {/* Table */}
          <div className="glass rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
            <div className="p-6 bg-gray-800/50 border-b border-white/10">
              <h3 className="text-2xl font-black text-white">Analysis Results</h3>
              <p className="text-gray-400 mt-1">Detailed risk assessment for all transactions</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10">
                <thead className="bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Vendor</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Risk Score</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {results.slice(0, 50).map((transaction, index) => (
                    <tr key={index} className="hover:bg-white/5 transition">
                      <td className="px-6 py-4 text-sm font-medium text-white">{transaction.vendors?.name}</td>
                      <td className="px-6 py-4 text-sm font-bold text-yellow-400">
                        ${parseFloat(transaction.amount).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">{transaction.departments?.name}</td>
                      <td className="px-6 py-4 text-sm font-bold text-white">{transaction.riskAnalysis?.score || 0}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getRiskColor(transaction.riskAnalysis?.level)}`}>
                          {transaction.riskAnalysis?.level || 'LOW'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {results.length > 50 && (
              <div className="p-4 bg-gray-800/50 border-t border-white/10 text-center">
                <p className="text-sm text-gray-400">
                  Showing first 50 results. Download CSV for complete data.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
export default CSVUpload;