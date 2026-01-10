import { createClient } from '@supabase/supabase-js';
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase environment variables! ');
  throw new Error('Missing Supabase credentials');
}
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const fetchTransactionsWithDetails = async () => {
  const { data, error } = await supabase
    .from('transactions')
    .select(`
      *,
      departments (name, code, budget),
      vendors (name, category, registration_number)
    `)
    .order('date', { ascending: false });
  if (error) throw error;
  return data;
};
export const fetchDepartments = async () => {
  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .order('name');
  if (error) throw error;
  return data;
};
export const fetchVendors = async () => {
  const { data, error } = await supabase
    .from('vendors')
    .select('*')
    .order('name');
  if (error) throw error;
  return data;
};
export const saveRiskResults = async (riskResults) => {
  const records = riskResults.map(result => ({
    transaction_id: result.transactionId,
    risk_score: result.score,
    risk_level: result.level,
    triggered_rules: result.triggeredRules,
    explanation: result.explanation
  }));
  const { error } = await supabase
    .from('risk_results')
    .upsert(records, { onConflict: 'transaction_id' });
  if (error) throw error;
};