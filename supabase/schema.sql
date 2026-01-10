-- This schema is for a fraud detection system for government spending.
-- SECURITY WARNING:
-- The Row Level Security (RLS) policies in this file are configured for DEVELOPMENT/DEMO purposes with public access enabled.
-- FOR PRODUCTION USE:
-- - Implement proper authentication
-- - Restrict policies based on user roles
-- - Enable audit logging
-- - Review all USING (true) policies
-- Learn more:https://supabase.com/docs/guides/auth/row-level-security

CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  budget DECIMAL(15, 2),
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  registration_number VARCHAR(100) UNIQUE,
  first_payment_date DATE,
  total_contracts INTEGER DEFAULT 0,
  total_amount_paid DECIMAL(15, 2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
  vendor_id UUID REFERENCES vendors(id) ON DELETE CASCADE,
  amount DECIMAL(15, 2) NOT NULL CHECK (amount > 0),
  description TEXT,
  date DATE NOT NULL,
  payment_method VARCHAR(50),
  invoice_number VARCHAR(100),
  fiscal_year INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
CREATE TABLE risk_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE UNIQUE,
  risk_score INTEGER NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  risk_level VARCHAR(20) NOT NULL,
  triggered_rules JSONB,
  explanation TEXT,
  calculated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX idx_transactions_department ON transactions(department_id);
CREATE INDEX idx_transactions_vendor ON transactions(vendor_id);
CREATE INDEX idx_transactions_date ON transactions(date DESC);
CREATE INDEX idx_transactions_amount ON transactions(amount DESC);
CREATE INDEX idx_risk_results_score ON risk_results(risk_score DESC);
CREATE INDEX idx_risk_results_level ON risk_results(risk_level);
INSERT INTO departments (name, code, budget, description) VALUES
  ('Public Works', 'PW', 5000000.00, 'Infrastructure, roads, and public facilities'),
  ('Education', 'EDU', 8000000.00, 'Schools, libraries, and educational programs'),
  ('Healthcare', 'HC', 12000000.00, 'Public health services and medical facilities'),
  ('Transportation', 'TRANS', 6000000.00, 'Public transit and transportation infrastructure'),
  ('Administration', 'ADMIN', 3000000.00, 'General government operations and management'),
  ('Public Safety', 'SAFETY', 7000000.00, 'Police, fire, and emergency services'),
  ('Parks & Recreation', 'PARKS', 2500000.00, 'Parks maintenance and recreational programs');
INSERT INTO vendors (name, category, registration_number, first_payment_date) VALUES
  ('ABC Construction Ltd', 'Construction', 'REG-2020-001', '2020-03-15'),
  ('TechServe Solutions', 'IT Services', 'REG-2021-045', '2021-06-20'),
  ('MediSupply Corp', 'Medical Equipment', 'REG-2019-033', '2019-08-10'),
  ('QuickPrint Services', 'Office Supplies', 'REG-2022-089', '2022-01-05'),
  ('Elite Consultants', 'Consulting', 'REG-2023-120', '2023-09-12'),
  ('BuildPro Engineering', 'Construction', 'REG-2021-067', '2021-11-30'),
  ('DataFlow Systems', 'IT Services', 'REG-2020-088', '2020-05-18'),
  ('HealthPlus Equipment', 'Medical Equipment', 'REG-2022-034', '2022-04-22'),
  ('Global Transport Co', 'Transportation', 'REG-2019-012', '2019-02-14'),
  ('Office Essentials', 'Office Supplies', 'REG-2023-145', '2023-11-08'),
  ('SecureNet Systems', 'Security', 'REG-2020-099', '2020-07-22'),
  ('GreenScape Landscaping', 'Maintenance', 'REG-2021-134', '2021-09-05'),
  ('PowerGen Utilities', 'Utilities', 'REG-2019-067', '2019-11-18'),
  ('Metro Supplies Inc', 'General Supplies', 'REG-2022-178', '2022-06-30'),
  ('ProTech Consultants', 'Consulting', 'REG-2023-089', '2023-04-15');
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_results ENABLE ROW LEVEL SECURITY
CREATE POLICY "Public read access departments" ON departments FOR SELECT USING (true);
CREATE POLICY "Public read access vendors" ON vendors FOR SELECT USING (true);
CREATE POLICY "Public read access transactions" ON transactions FOR SELECT USING (true);
CREATE POLICY "Public read access risk_results" ON risk_results FOR SELECT USING (true);
CREATE POLICY "Public insert transactions" ON transactions FOR INSERT WITH CHECK (true);
CREATE POLICY "Public insert risk_results" ON risk_results FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update risk_results" ON risk_results FOR UPDATE USING (true);