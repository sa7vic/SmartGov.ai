const RISK_CLASSIFICATION = {
  CRITICAL: { min: 70, max: 100, label: 'CRITICAL', color: '🔴', priority: 1 },
  HIGH: { min: 50, max: 69, label:  'HIGH', color: '🟠', priority: 2 },
  MEDIUM: { min: 30, max: 49, label: 'MEDIUM', color:  '🟡', priority: 3 },
  LOW: { min: 15, max: 29, label:  'LOW', color: '🔵', priority: 4 },
  MINIMAL: { min:  0, max: 14, label: 'MINIMAL', color: '🟢', priority:  5 }
};
export function calculateRiskScore(transaction, historicalTransactions = []) {
  const context = buildContext(transaction, historicalTransactions);
  const rules = [];
  let totalScore = 0;
  const redFlags = [];
  const warnings = [];
  const recommendations = [];
  if (context. deptStats.count >= 3 && context.amount > context.deptStats.avg * 2) {
    const points = 30;
    totalScore += points;
    rules.push({
      rule: `High amount:  ${(context.amount / context.deptStats.avg).toFixed(1)}× department average`,
      points,
      details: `Amount $${context.amount.toLocaleString()} exceeds department average $${Math.round(context.deptStats.avg).toLocaleString()}`,
      severity: 'high'
    });
    warnings.push('Amount significantly exceeds department average');
  }
  if (context.deptStats.count >= 3 && context.amount > context. deptStats.avg * 3) {
    const points = 25;
    totalScore += points;
    rules.push({
      rule: `Very high amount: ${(context.amount / context. deptStats.avg).toFixed(1)}× department average`,
      points,
      details: 'Exceptional spending for this department',
      severity: 'critical'
    });
    redFlags.push('Exceptionally high amount for department');
  }
  if (context.amount >= 100000) {
    const points = 25;
    totalScore += points;
    rules.push({
      rule: `Large transaction: $${context.amount.toLocaleString()}`,
      points,
      details: 'Requires executive approval',
      severity: 'high'
    });
  } else if (context.amount >= 50000) {
    const points = 18;
    totalScore += points;
    rules.push({
      rule: `Significant transaction: $${context.amount. toLocaleString()}`,
      points,
      details: 'Requires director approval',
      severity: 'medium'
    });
  } else if (context.amount >= 25000) {
    const points = 12;
    totalScore += points;
    rules.push({
      rule: `Elevated transaction: $${context.amount. toLocaleString()}`,
      points,
      details: 'Requires manager approval',
      severity: 'medium'
    });
  } else if (context.amount >= 10000) {
    const points = 8;
    totalScore += points;
    rules.push({
      rule: `Standard large transaction: $${context.amount. toLocaleString()}`,
      points,
      details: 'Standard oversight required',
      severity: 'low'
    });
  } else if (context.amount >= 5000) {
    const points = 5;
    totalScore += points;
    rules.push({
      rule: `Moderate transaction: $${context.amount. toLocaleString()}`,
      points,
      details: 'Routine approval process',
      severity: 'low'
    });
  }
  const thisMonth = context.date.getMonth();
  const thisYear = context.date.getFullYear();
  const sameMonthTransactions = context.vendorHistory.filter(t => {
    const tDate = new Date(t.date);
    return tDate.getMonth() === thisMonth && tDate. getFullYear() === thisYear;
  });
  if (sameMonthTransactions.length >= 3) {
    const points = 20;
    totalScore += points;
    rules.push({
      rule: `Repeat vendor: ${sameMonthTransactions.length + 1} payments this month`,
      points,
      details: 'Multiple payments to same vendor in short period',
      severity: 'medium'
    });
    warnings.push(`${sameMonthTransactions.length + 1} payments to vendor this month`);
  }
  const dayOfMonth = context.date.getDate();
  const lastDayOfMonth = new Date(context.date.getFullYear(), context.date.getMonth() + 1, 0).getDate();
  const daysFromEnd = lastDayOfMonth - dayOfMonth;
  if (daysFromEnd <= 2) {
    const points = 15;
    totalScore += points;
    rules.push({
      rule: 'End-of-month spending',
      points,
      details:  `Transaction ${daysFromEnd === 0 ? 'on last day' : `${daysFromEnd + 1} days before month end`}`,
      severity: 'medium'
    });
    warnings.push('End-of-month transactions may indicate budget exhaustion');
  }
  if (context.vendorStats.count >= 3 && context.amount > context. vendorStats.avg * 1.5) {
    const points = 25;
    totalScore += points;
    rules.push({
      rule: `Sudden spike: ${Math.round((context.amount / context.vendorStats.avg - 1) * 100)}% above vendor average`,
      points,
      details: `Vendor average: $${Math.round(context.vendorStats.avg).toLocaleString()}`,
      severity: 'high'
    });
    redFlags.push('Significant increase from vendor\'s typical amount');
    recommendations.push('Verify reason for amount increase');
  }
  if (context.vendorStats.count >= 3 && context.amount > context.vendorStats.avg * 2) {
    const points = 20;
    totalScore += points;
    rules.push({
      rule: `Massive spike: ${(context.amount / context.vendorStats.avg).toFixed(1)}× vendor average`,
      points,
      details: 'Dramatic increase from typical payment',
      severity: 'critical'
    });
    redFlags.push('Dramatic increase requires justification');
  }
  if (context.vendorStats. count === 0) {
    const points = context.amount >= 10000 ? 20 : 10;
    totalScore += points;
    rules.push({
      rule: 'New vendor - first payment',
      points,
      details: 'No prior transaction history',
      severity:  context.amount >= 10000 ?  'high' : 'medium'
    });
    warnings.push('New vendor requires vetting');
    recommendations.push('Verify vendor registration and credentials');
  } else if (context.vendorStats.count <= 2) {
    const points = 8;
    totalScore += points;
    rules.push({
      rule: `Limited vendor history (${context.vendorStats.count} transaction${context.vendorStats.count > 1 ? 's' : ''})`,
      points,
      details: 'Vendor relationship not established',
      severity: 'low'
    });
  }
  const roundAmounts = [5000, 10000, 15000, 20000, 25000, 50000, 75000, 100000, 150000, 200000, 250000];
  if (roundAmounts.includes(context.amount)) {
    const points = 12;
    totalScore += points;
    rules.push({
      rule: `Exact round amount: $${context.amount. toLocaleString()}`,
      points,
      details: 'May indicate estimate rather than actual invoice',
      severity: 'medium'
    });
    warnings.push('Verify amount matches actual invoice');
  } else if (context.amount % 10000 === 0 && context.amount >= 10000) {
    const points = 8;
    totalScore += points;
    rules.push({
      rule: `Round $10K increment`,
      points,
      details:  'Suspiciously precise amount',
      severity: 'low'
    });
  } else if (context.amount % 5000 === 0 && context.amount >= 5000) {
    const points = 5;
    totalScore += points;
    rules.push({
      rule: `Round $5K increment`,
      points,
      details: 'Uncommon precision',
      severity: 'low'
    });
  }
  const thresholds = [10000, 25000, 50000, 100000, 250000];
  for (const threshold of thresholds) {
    const diff = threshold - context.amount;
    if (diff > 0 && diff < threshold * 0.05) {
      const points = 18;
      totalScore += points;
      rules.push({
        rule: `Just below $${threshold.toLocaleString()} threshold`,
        points,
        details: `Only $${diff.toLocaleString()} below approval threshold`,
        severity: 'high'
      });
      redFlags.push(`Suspiciously close to $${threshold.toLocaleString()} threshold`);
      break;
    }
  }
  const sameDayCount = context.sameDayTransactions.length;
  if (sameDayCount >= 2) {
    const points = 25;
    totalScore += points;
    rules.push({
      rule: `${sameDayCount + 1} transactions on same day`,
      points,
      details:  'Possible splitting to avoid thresholds',
      severity: 'critical'
    });
    redFlags.push('Multiple same-day transactions suggest splitting');
    recommendations.push('Investigate reason for transaction splitting');
  } else if (sameDayCount === 1) {
    const points = 15;
    totalScore += points;
    rules.push({
      rule: '2 transactions on same day',
      points,
      details: 'Unusual payment pattern',
      severity: 'medium'
    });
    warnings.push('Multiple same-day payments require justification');
  }
  if (context.vendorStats.highRiskCount >= 2) {
    const points = 22;
    totalScore += points;
    rules.push({
      rule: `Vendor has ${context.vendorStats.highRiskCount} high-risk flags`,
      points,
      details: 'Pattern of suspicious activity',
      severity: 'critical'
    });
    redFlags.push('Vendor has concerning history');
  } else if (context.vendorStats.highRiskCount === 1) {
    const points = 10;
    totalScore += points;
    rules.push({
      rule: 'Vendor has 1 previous high-risk flag',
      points,
      details: 'Prior alert on file',
      severity: 'medium'
    });
  }
  const suspiciousKeywords = [
    { word: 'cash', points: 25, severity: 'critical' },
    { word: 'urgent', points: 12, severity: 'medium' },
    { word: 'emergency', points: 12, severity: 'medium' },
    { word: 'immediate', points: 10, severity: 'medium' },
    { word: 'confidential', points: 15, severity: 'high' },
    { word: 'offshore', points: 30, severity: 'critical' }
  ];
  for (const { word, points, severity } of suspiciousKeywords) {
    if (context.descriptionLower.includes(word)) {
      totalScore += points;
      rules. push({
        rule: `Suspicious keyword: "${word}"`,
        points,
        details: 'High-risk language in description',
        severity
      });
      if (severity === 'critical') {
        redFlags.push(`Description contains "${word}"`);
      } else {
        warnings.push(`Review context of "${word}"`);
      }
      break;
    }
  }
  const descLength = context.description.trim().length;
  if (descLength === 0) {
    const points = 15;
    totalScore += points;
    rules.push({
      rule: 'Missing description',
      points,
      details: 'No transaction description provided',
      severity: 'high'
    });
    redFlags.push('Transaction lacks description');
  } else if (descLength < 15) {
    const points = 10;
    totalScore += points;
    rules.push({
      rule: `Vague description (${descLength} chars)`,
      points,
      details: 'Insufficient detail',
      severity: 'medium'
    });
    warnings.push('Description too brief');
  }
  if (context.dayOfWeek === 0 || context.dayOfWeek === 6) {
    const points = 10;
    totalScore += points;
    rules. push({
      rule: 'Weekend transaction',
      points,
      details: 'Activity outside normal business days',
      severity: 'medium'
    });
    warnings.push('Weekend transactions have reduced oversight');
  }
  if (context.hour < 6 || context.hour > 20) {
    const points = 8;
    totalScore += points;
    rules.push({
      rule: `After-hours transaction (${context.hour}:00)`,
      points,
      details: 'Outside normal business hours',
      severity:  'low'
    });
  }
  if (context.deptStats.count >= 5 && context.amount > context. deptStats.max) {
    const points = 20;
    totalScore += points;
    rules.push({
      rule: 'Exceeds department historical maximum',
      points,
      details: `Previous max: $${Math.round(context.deptStats.max).toLocaleString()}`,
      severity: 'high'
    });
    redFlags.push('Amount exceeds all previous department transactions');
  }
  const trustFactors = [];
  if (context.vendorStats.count >= 10 && context.vendorStats.highRiskCount === 0) {
    totalScore -= 8;
    trustFactors.push({
      factor: 'Established trusted vendor',
      adjustment: -8,
      details: `${context.vendorStats.count} transactions with clean record`
    });
  }
  if (context.description.length >= 50) {
    totalScore -= 5;
    trustFactors. push({
      factor: 'Detailed documentation',
      adjustment: -5,
      details: 'Comprehensive description provided'
    });
  }
  if (context.dayOfWeek >= 1 && context.dayOfWeek <= 5 && context.hour >= 8 && context.hour <= 17) {
    totalScore -= 3;
    trustFactors.push({
      factor: 'Normal business hours',
      adjustment: -3,
      details: 'Transaction during standard hours'
    });
  }
  if (context.vendorStats.count >= 5 &&
      context.amount >= context.vendorStats.avg * 0.5 &&
      context.amount <= context.vendorStats.avg * 1.8) {
    totalScore -= 6;
    trustFactors.push({
      factor: 'Consistent amount pattern',
      adjustment: -6,
      details: 'Aligns with vendor history'
    });
  }
  totalScore = Math.max(0, Math.min(100, totalScore));
  const classification = classifyRisk(totalScore);
  const approvalRequired = getApprovalRequirement(context.amount, totalScore);
  const actionItems = generateActionItems(totalScore, redFlags, warnings);
  return {
    score: totalScore,
    level: classification.label,
    priority: classification.priority,
    triggeredRules: rules. sort((a, b) => b.points - a.points),
    redFlags,
    warnings,
    recommendations,
    trustFactors,
    approvalRequired,
    actionItems,
    summary: {
      amount: context.amount,
      vendor: context.vendor,
      department: context.department,
      totalRulesTriggered: rules.length,
      criticalIssues: redFlags.length,
      warningCount: warnings.length,
      trustFactorCount: trustFactors.length,
      requiresImmediateAttention: classification.priority <= 2 || redFlags.length >= 2
    },
    confidence: {
      score: calculateConfidence(rules. length, context.vendorStats.count, redFlags.length),
      level: rules.length >= 5 ? 'HIGH' : rules.length >= 3 ? 'MEDIUM' : 'LOW',
      factors: {
        dataPoints: rules.length,
        vendorHistory: context.vendorStats.count,
        hasRedFlags: redFlags.length > 0
      }
    }
  };
}
function buildContext(transaction, historicalTransactions) {
  const amount = parseFloat(transaction.amount) || 0;
  const vendor = transaction.vendors?. name || '';
  const department = transaction.departments?.name || '';
  const description = transaction.description || '';
  const date = new Date(transaction.date);
  const vendorHistory = historicalTransactions.filter(
    t => t.vendors?.name === vendor && t.id !== transaction.id
  );
  const departmentHistory = historicalTransactions.filter(
    t => t.departments?.name === department && t.id !== transaction. id
  );
  const sameDayTransactions = historicalTransactions.filter(t => {
    const tDate = new Date(t.date);
    return (
      t.vendors?.name === vendor &&
      tDate.toDateString() === date.toDateString() &&
      t.id !== transaction.id
    );
  });
  const vendorStats = calculateVendorStats(vendorHistory);
  const deptStats = calculateDepartmentStats(departmentHistory);
  return {
    transaction,
    amount,
    vendor,
    vendorLower: vendor.toLowerCase(),
    department,
    description,
    descriptionLower: description.toLowerCase(),
    date,
    dayOfWeek: date.getDay(),
    hour: date.getHours(),
    vendorHistory,
    departmentHistory,
    sameDayTransactions,
    vendorStats,
    deptStats
  };
}
function calculateVendorStats(vendorHistory) {
  if (vendorHistory.length === 0) {
    return { count: 0, avg: 0, min: 0, max: 0, highRiskCount: 0 };
  }
  const amounts = vendorHistory.map(t => parseFloat(t.amount));
  const avg = amounts.reduce((sum, amt) => sum + amt, 0) / amounts.length;
  const min = Math.min(...amounts);
  const max = Math. max(...amounts);
  const highRiskCount = vendorHistory. filter(t =>
    t.riskAnalysis?.level === 'HIGH' || t.riskAnalysis?.level === 'CRITICAL'
  ).length;
  return { count: vendorHistory.length, avg, min, max, highRiskCount };
}
function calculateDepartmentStats(departmentHistory) {
  if (departmentHistory.length === 0) {
    return { count: 0, avg: 0, min:  0, max: 0 };
  }
  const amounts = departmentHistory.map(t => parseFloat(t.amount));
  const avg = amounts.reduce((sum, amt) => sum + amt, 0) / amounts.length;
  const min = Math.min(...amounts);
  const max = Math.max(...amounts);
  return { count: departmentHistory.length, avg, min, max };
}
function classifyRisk(score) {
  for (const classification of Object.values(RISK_CLASSIFICATION)) {
    if (score >= classification.min && score <= classification.max) {
      return classification;
    }
  }
  return RISK_CLASSIFICATION.MINIMAL;
}
function getApprovalRequirement(amount, riskScore) {
  let level = 'Standard Approval';
  if (amount >= 100000) level = 'Executive Team';
  else if (amount >= 50000) level = 'Department Director';
  else if (amount >= 25000) level = 'Manager';
  else if (amount >= 10000) level = 'Supervisor';
  const requiresEnhanced = riskScore >= 50;
  return {
    level,
    enhanced: requiresEnhanced,
    dualSignature: requiresEnhanced && amount >= 50000,
    boardNotification: amount >= 250000 || riskScore >= 70,
    notes: requiresEnhanced ? 'Enhanced review required due to risk score' : 'Standard process applies'
  };
}
function generateActionItems(score, redFlags, warnings) {
  const items = [];
  if (score >= 70) {
    items.push({ priority: 'IMMEDIATE', action: 'HALT - Requires fraud investigation' });
    items.push({ priority: 'IMMEDIATE', action: 'Escalate to CFO' });
  } else if (score >= 50) {
    items.push({ priority: 'HIGH', action: 'Executive approval required' });
    items.push({ priority: 'HIGH', action: 'Verify all documentation' });
  } else if (score >= 30) {
    items.push({ priority: 'MEDIUM', action: 'Supervisor review required' });
    items.push({ priority: 'MEDIUM', action: 'Verify invoice matches PO' });
  } else if (score >= 15) {
    items.push({ priority: 'LOW', action:  'Standard approval process' });
  } else {
    items.push({ priority: 'ROUTINE', action: 'Standard processing' });
  }
  if (redFlags.length > 0) {
    items.push({ priority: 'HIGH', action: `Address ${redFlags.length} critical concern(s)` });
  }
  return items;
}
function calculateConfidence(ruleCount, vendorHistory, redFlagCount) {
  let confidence = 50;
  if (ruleCount >= 5) confidence += 20;
  else if (ruleCount >= 3) confidence += 10;
  if (vendorHistory >= 10) confidence += 20;
  else if (vendorHistory >= 5) confidence += 10;
  if (redFlagCount > 0) confidence += 10;
  return Math.max(0, Math.min(100, confidence));
}
export function calculateBatchRiskScores(transactions) {
  const results = transactions.map((txn, idx) => {
    if (idx < 3) console.log(`\nTransaction ${idx + 1}:`);
    const riskAnalysis = calculateRiskScore(txn, transactions);
    return { ...txn, riskAnalysis };
  });
  const summary = {
    total: results.length,
    critical: results.filter(r => r.riskAnalysis. level === 'CRITICAL').length,
    high: results.filter(r => r.riskAnalysis.level === 'HIGH').length,
    medium: results. filter(r => r.riskAnalysis.level === 'MEDIUM').length,
    low: results.filter(r => r. riskAnalysis.level === 'LOW').length,
    minimal: results.filter(r => r.riskAnalysis.level === 'MINIMAL').length
  };
  return results;
}