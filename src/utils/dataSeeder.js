import 'dotenv/config';
import { supabase } from '../lib/supabaseClient.js';
export const generateMockTransactions = async () => {
  try {
    console.log('🌱 SmartGov.ai Data Seeder Starting...');
    const { data: departments } = await supabase. from('departments').select('*');
    const { data: vendors } = await supabase.from('vendors').select('*');
    if (!departments || !vendors) {
      throw new Error('Please ensure departments and vendors are seeded first');
    }
    console.log(`Found ${departments.length} departments and ${vendors.length} vendors`);
    const transactions = [];
    const startDate = new Date('2024-01-01');
    const endDate = new Date('2025-12-31');
    const transactionCount = 300;
    for (let i = 0; i < transactionCount; i++) {
      const randomDate = new Date(
        startDate.getTime() + Math.random() * (endDate.getTime() - startDate.getTime())
      );
      const dept = departments[Math. floor(Math.random() * departments.length)];
      const vendor = vendors[Math.floor(Math.random() * vendors.length)];
      let amount;
      const rand = Math.random();
      if (rand < 0.6) {
        amount = Math.floor(Math.random() * 50000) + 5000;
      } else if (rand < 0.75) {
        amount = [10000, 25000, 50000, 75000, 100000][Math. floor(Math.random() * 5)];
      } else if (rand < 0.9) {
        amount = Math.floor(Math.random() * 200000) + 100000;
      } else {
        amount = Math.floor(Math.random() * 500000) + 200000;
      }
      if (Math.random() > 0.25) {
        amount += Math.random() * 999.99;
      }
      transactions.push({
        department_id: dept.id,
        vendor_id: vendor.id,
        amount:   Math.round(amount * 100) / 100,
        description: generateDescription(vendor.category, amount),
        date: randomDate.toISOString().split('T')[0],
        payment_method: getPaymentMethod(amount),
        invoice_number: `INV-${randomDate.getFullYear()}-${String(Math.floor(Math.random() * 99999)).padStart(5, '0')}`,
        fiscal_year: randomDate.getFullYear()
      });
      if ((i + 1) % 50 === 0) {
        console.log(`Generated ${i + 1}/${transactionCount} transactions...`);
      }
    }
    console.log('Inserting transactions into database...');
    const batchSize = 100;
    for (let i = 0; i < transactions.length; i += batchSize) {
      const batch = transactions.slice(i, i + batchSize);
      const { error } = await supabase. from('transactions').insert(batch);
      if (error) throw error;
      console.log(`   Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(transactions.length / batchSize)}`);
    }
    console.log(`✅ Successfully seeded ${transactions.length} transactions to SmartGov.ai database!`);
    console.log('Run "npm run dev" to start the application');
    return transactions;
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    throw error;
  }
};
const getPaymentMethod = (amount) => {
  if (amount > 100000) return 'Wire Transfer';
  if (amount > 50000) return Math.random() > 0.5 ? 'Wire Transfer' : 'ACH';
  if (amount > 10000) return Math.random() > 0.5 ? 'ACH' : 'Check';
  return ['Check', 'ACH', 'Credit Card'][Math.floor(Math. random() * 3)];
};
const generateDescription = (category, amount) => {
  const descriptions = {
    'Construction': [
      'Road repair and resurfacing - Phase 2',
      'Municipal building renovation project',
      'Bridge infrastructure maintenance',
      'Sidewalk replacement and repairs',
      'Public facility construction materials',
      'Structural engineering assessment',
      'Foundation repair services'
    ],
    'IT Services': [
      'Enterprise software licensing renewal',
      'Network infrastructure upgrade',
      'Cybersecurity audit and consulting',
      'Cloud hosting services - Annual contract',
      'IT equipment procurement and setup',
      'Database management system upgrade',
      'Technical support services contract'
    ],
    'Medical Equipment': [
      'Hospital diagnostic equipment purchase',
      'Medical supplies - Q4 procurement',
      'Emergency room equipment upgrade',
      'Surgical instruments and supplies',
      'Healthcare facility equipment lease',
      'Medical imaging system maintenance',
      'Patient monitoring systems'
    ],
    'Office Supplies': [
      'Office furniture and ergonomic equipment',
      'Bulk printing and paper supplies',
      'Stationery and administrative consumables',
      'Office technology and equipment',
      'Administrative supplies - Annual order',
      'Conference room equipment',
      'Employee workspace supplies'
    ],
    'Consulting':  [
      'Strategic planning consultation services',
      'Management advisory and optimization',
      'Policy development consulting project',
      'Organizational efficiency assessment',
      'Professional advisory services',
      'Change management consulting',
      'Process improvement analysis'
    ],
    'Transportation': [
      'Fleet vehicle maintenance and repair',
      'Public transportation equipment',
      'Vehicle procurement - Municipal fleet',
      'Fuel and logistics management',
      'Transit system upgrade components',
      'Fleet management software license',
      'Vehicle safety inspection services'
    ],
    'Security': [
      'Security system installation and monitoring',
      'Access control system upgrade',
      'Surveillance equipment procurement',
      'Security consulting and assessment',
      'Emergency response system maintenance',
      'Perimeter security enhancement',
      'Cybersecurity infrastructure'
    ],
    'Maintenance': [
      'Facility maintenance and janitorial services',
      'Landscaping and grounds maintenance',
      'HVAC system repair and maintenance',
      'Plumbing and electrical services',
      'Building exterior maintenance',
      'Preventive maintenance contract',
      'Emergency repair services'
    ],
    'Utilities': [
      'Electrical utility services - Monthly',
      'Water and sewer services',
      'Natural gas supply contract',
      'Telecommunications services',
      'Waste management services',
      'Energy efficiency upgrade',
      'Utility infrastructure maintenance'
    ],
    'General Supplies': [
      'General procurement - Various items',
      'Miscellaneous supplies and equipment',
      'Bulk purchasing - Multiple categories',
      'Inventory replenishment',
      'General operating supplies',
      'Facility supplies and materials',
      'Multi-department supply order'
    ]
  };
  const categoryDescriptions = descriptions[category] || descriptions['General Supplies'];
  let desc = categoryDescriptions[Math.floor(Math.random() * categoryDescriptions. length)];
  if (amount > 100000) {
    desc += ` - Contract #${Math.floor(Math.random() * 9000) + 1000}`;
  }
  return desc;
};
generateMockTransactions()
  .then(() => {
    console.log('✅ Seeding complete!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Seeding failed:', error. message);
    process.exit(1);
  });