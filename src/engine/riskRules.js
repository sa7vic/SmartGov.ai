export const RISK_RULES = [
  {
    id: 'high_amount',
    name: 'High Amount Transaction',
    description: 'Transaction amount exceeds department average significantly',
    weight: 30,
    category: 'Financial',
    evaluate: (transaction, context) => {
      const deptAvg = context.departmentAverage || 0;
      if (deptAvg === 0) return { triggered: false, score: 0 };
      const multiplier = transaction.amount / deptAvg;
      if (multiplier > 3) {
        return {
          triggered: true,
          score: 30,
          explanation: `Amount is ${multiplier.toFixed(1)}× department average ($${deptAvg.toLocaleString()})`
        };
      }
      if (multiplier > 2) {
        return {
          triggered: true,
          score:  20,
          explanation: `Amount is ${multiplier.toFixed(1)}× department average ($${deptAvg.toLocaleString()})`
        };
      }
      return { triggered: false, score: 0 };
    }
  },
  {
    id: 'repeat_vendor',
    name:  'Repeat Vendor Pattern',
    description: 'Same vendor paid multiple times in short period',
    weight: 20,
    category: 'Behavioral',
    evaluate: (transaction, context) => {
      const vendorCount = context.vendorMonthlyCount || 0;
      if (vendorCount > 5) {
        return {
          triggered: true,
          score:  25,
          explanation: `Vendor paid ${vendorCount} times this month (high frequency)`
        };
      }
      if (vendorCount > 3) {
        return {
          triggered: true,
          score: 20,
          explanation: `Vendor paid ${vendorCount} times this month`
        };
      }
      return { triggered: false, score:  0 };
    }
  },
  {
    id: 'end_of_month',
    name: 'End-of-Month Payment',
    description: 'Transaction occurred in last 3 days of month',
    weight: 15,
    category:  'Temporal',
    evaluate: (transaction) => {
      const date = new Date(transaction.date);
      const dayOfMonth = date.getDate();
      const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
      if (lastDay - dayOfMonth < 3) {
        return {
          triggered:  true,
          score: 15,
          explanation: `Transaction on day ${dayOfMonth}/${lastDay} (end-of-month budget pressure)`
        };
      }
      return { triggered: false, score: 0 };
    }
  },
  {
    id: 'sudden_spike',
    name: 'Sudden Spending Spike',
    description: 'Transaction amount significantly higher than recent pattern',
    weight: 25,
    category: 'Statistical',
    evaluate: (transaction, context) => {
      const recentAvg = context.vendorRecentAverage || 0;
      if (recentAvg === 0) return { triggered: false, score: 0 };
      const increase = ((transaction.amount - recentAvg) / recentAvg) * 100;
      if (increase > 100) {
        return {
          triggered: true,
          score:  25,
          explanation: `${increase.toFixed(0)}% increase from vendor's recent average ($${recentAvg.toLocaleString()})`
        };
      }
      if (increase > 50) {
        return {
          triggered: true,
          score: 18,
          explanation: `${increase.toFixed(0)}% increase from vendor's recent average ($${recentAvg.toLocaleString()})`
        };
      }
      return { triggered: false, score: 0 };
    }
  },
  {
    id: 'new_vendor',
    name: 'New Vendor',
    description: 'First-time payment to vendor',
    weight: 10,
    category: 'Relationship',
    evaluate: (transaction, context) => {
      if (context.isNewVendor) {
        return {
          triggered: true,
          score: 10,
          explanation: 'First-time vendor (no payment history)'
        };
      }
      return { triggered: false, score: 0 };
    }
  },
  {
    id: 'round_amount',
    name: 'Round Number Payment',
    description: 'Suspiciously round transaction amount',
    weight: 8,
    category: 'Pattern',
    evaluate: (transaction) => {
      const amount = transaction.amount;
      if (amount >= 10000 && amount % 10000 === 0) {
        return {
          triggered: true,
          score: 10,
          explanation: `Exact round amount:  $${amount.toLocaleString()} (unusual for real invoices)`
        };
      }
      if (amount >= 5000 && amount % 5000 === 0) {
        return {
          triggered: true,
          score: 8,
          explanation: `Round amount: $${amount.toLocaleString()}`
        };
      }
      return { triggered: false, score: 0 };
    }
  },
  {
    id: 'weekend_transaction',
    name: 'Weekend Transaction',
    description: 'Transaction processed on weekend',
    weight: 12,
    category: 'Temporal',
    evaluate: (transaction) => {
      const date = new Date(transaction.date);
      const day = date.getDay();
      if (day === 0 || day === 6) {
        return {
          triggered: true,
          score: 12,
          explanation: `Processed on ${day === 0 ? 'Sunday' : 'Saturday'} (unusual government activity)`
        };
      }
      return { triggered: false, score: 0 };
    }
  }
];
export const getRiskThresholds = () => ({
  LOW: 20,
  MEDIUM: 40,
  HIGH: 60,
  CRITICAL: 80
});
export const getRiskLevel = (score) => {
  const thresholds = getRiskThresholds();
  if (score >= thresholds. CRITICAL) return { level: 'CRITICAL', color: '#DC2626', bgColor: '#FEE2E2' };
  if (score >= thresholds.HIGH) return { level: 'HIGH', color: '#EA580C', bgColor: '#FFEDD5' };
  if (score >= thresholds.MEDIUM) return { level: 'MEDIUM', color: '#D97706', bgColor: '#FEF3C7' };
  return { level: 'LOW', color: '#059669', bgColor: '#D1FAE5' };
};