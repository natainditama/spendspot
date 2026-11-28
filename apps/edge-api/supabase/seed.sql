-- =============================================================================
-- SpendSpot: Database Seeder (seed.sql)
-- Description: Production-ready mock and baseline dataset for SpendSpot.
--
-- How to import into Supabase:
-- 1. Via Supabase Studio: Open SQL Editor -> New Query -> Paste this file -> Click "Run".
-- 2. Via Supabase CLI: Run `supabase db reset` or `supabase db seed`.
--
-- Default Demo User Credentials:
-- Email:    demo@spendspot.app
-- Password: Password123!
-- User ID:  a0000000-0000-0000-0000-000000000001
--
-- Secondary USD Demo User:
-- Email:    alex@spendspot.app
-- Password: Password123!
-- User ID:  a0000000-0000-0000-0000-000000000002
-- =============================================================================

-- Ensure required crypto extension is ready for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- =============================================================================
-- 1. SEED AUTH USERS & IDENTITIES
-- =============================================================================

-- Fix any NULL token columns in existing auth.users to prevent GoTrue 500 schema scan error
DO $$
BEGIN
  UPDATE auth.users
  SET
    confirmation_token = COALESCE(confirmation_token, ''),
    recovery_token = COALESCE(recovery_token, ''),
    email_change = COALESCE(email_change, ''),
    email_change_token_new = COALESCE(email_change_token_new, '');
EXCEPTION
  WHEN undefined_column THEN NULL;
END $$;

DO $$
BEGIN
  BEGIN
    UPDATE auth.users SET email_change_token_current = COALESCE(email_change_token_current, '');
  EXCEPTION WHEN undefined_column THEN NULL;
  END;

  BEGIN
    UPDATE auth.users SET phone_change = COALESCE(phone_change, '');
  EXCEPTION WHEN undefined_column THEN NULL;
  END;

  BEGIN
    UPDATE auth.users SET phone_change_token = COALESCE(phone_change_token, '');
  EXCEPTION WHEN undefined_column THEN NULL;
  END;

  BEGIN
    UPDATE auth.users SET reauthentication_token = COALESCE(reauthentication_token, '');
  EXCEPTION WHEN undefined_column THEN NULL;
  END;
END $$;

-- Demo User 1: Nata Inditama (IDR)
INSERT INTO auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change,
  email_change_token_new
)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'demo@spendspot.app',
  extensions.crypt('Password123!', extensions.gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Nata Inditama","avatar_url":"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"}'::jsonb,
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  encrypted_password = EXCLUDED.encrypted_password,
  email_confirmed_at = EXCLUDED.email_confirmed_at,
  raw_app_meta_data = EXCLUDED.raw_app_meta_data,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data,
  confirmation_token = '',
  recovery_token = '',
  email_change = '',
  email_change_token_new = '',
  updated_at = NOW();

-- Demo User 2: Alex Rivera (USD)
INSERT INTO auth.users (
  id,
  instance_id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change,
  email_change_token_new
)
VALUES (
  'a0000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000000',
  'authenticated',
  'authenticated',
  'alex@spendspot.app',
  extensions.crypt('Password123!', extensions.gen_salt('bf')),
  NOW(),
  NOW(),
  NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Alex Rivera","avatar_url":"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"}'::jsonb,
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
)
ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  encrypted_password = EXCLUDED.encrypted_password,
  email_confirmed_at = EXCLUDED.email_confirmed_at,
  raw_app_meta_data = EXCLUDED.raw_app_meta_data,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data,
  confirmation_token = '',
  recovery_token = '',
  email_change = '',
  email_change_token_new = '',
  updated_at = NOW();

-- Link auth identities so GoTrue password login succeeds seamlessly
DO $$
BEGIN
  -- Clean up any previous identity rows for these users
  DELETE FROM auth.identities
  WHERE user_id IN (
    'a0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000002'
  );

  INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  )
  VALUES
    (
      'a0000000-0000-0000-0000-000000000001',
      'a0000000-0000-0000-0000-000000000001',
      '{"sub":"a0000000-0000-0000-0000-000000000001","email":"demo@spendspot.app","email_verified":true,"phone_verified":false}'::jsonb,
      'email',
      'a0000000-0000-0000-0000-000000000001',
      NOW(),
      NOW(),
      NOW()
    ),
    (
      'a0000000-0000-0000-0000-000000000002',
      'a0000000-0000-0000-0000-000000000002',
      '{"sub":"a0000000-0000-0000-0000-000000000002","email":"alex@spendspot.app","email_verified":true,"phone_verified":false}'::jsonb,
      'email',
      'a0000000-0000-0000-0000-000000000002',
      NOW(),
      NOW(),
      NOW()
    );
EXCEPTION
  WHEN undefined_table THEN
    -- If auth.identities table is absent in custom emulator, skip safely
    NULL;
END $$;

-- =============================================================================
-- 2. SEED PUBLIC USERS PROFILES
-- =============================================================================

INSERT INTO public.users (
  user_id,
  email,
  phone_number,
  full_name,
  avatar_url,
  preferred_currency,
  preferred_language,
  daily_limit,
  weekly_limit,
  monthly_limit,
  daily_ai_limit,
  created_at,
  updated_at
)
VALUES
  (
    'a0000000-0000-0000-0000-000000000001',
    'demo@spendspot.app',
    '+6281234567890',
    'Nata Inditama',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    'IDR',
    'id',
    100000.00,
    500000.00,
    2000000.00,
    20,
    NOW() - INTERVAL '30 days',
    NOW()
  ),
  (
    'a0000000-0000-0000-0000-000000000002',
    'alex@spendspot.app',
    '+14155552671',
    'Alex Rivera',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    'USD',
    'en',
    50.00,
    250.00,
    1000.00,
    20,
    NOW() - INTERVAL '30 days',
    NOW()
  )
ON CONFLICT (user_id) DO UPDATE SET
  full_name          = EXCLUDED.full_name,
  avatar_url         = EXCLUDED.avatar_url,
  preferred_currency = EXCLUDED.preferred_currency,
  preferred_language = EXCLUDED.preferred_language,
  daily_limit        = EXCLUDED.daily_limit,
  weekly_limit       = EXCLUDED.weekly_limit,
  monthly_limit      = EXCLUDED.monthly_limit,
  daily_ai_limit     = EXCLUDED.daily_ai_limit,
  updated_at         = NOW();

-- =============================================================================
-- 3. SEED SAVED GEOFENCE SPOTS
-- =============================================================================

INSERT INTO public.saved_spots (
  id,
  user_id,
  spot_name,
  category,
  default_payment_method,
  default_payment_provider,
  radius_meters,
  address,
  location,
  visit_count,
  last_visited_at,
  created_at,
  updated_at
)
VALUES
  (
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'MRT Bundaran HI',
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    75,
    'Jl. M.H. Thamrin No.28, Menteng, Jakarta Pusat',
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    42,
    NOW() - INTERVAL '3 hours',
    NOW() - INTERVAL '25 days',
    NOW()
  ),
  (
    'b0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'SCBD Office Tower',
    'HOUSING_AND_UTILITIES',
    'E_WALLET',
    'OVO',
    150,
    'Jl. Jend. Sudirman Kav. 52-53, Senayan, Jakarta Selatan',
    ST_SetSRID(ST_MakePoint(106.8095, -6.2255), 4326)::geography,
    128,
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '25 days',
    NOW()
  ),
  (
    'b0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'Kopi Kenangan Menara BCA',
    'FOOD_AND_BEVERAGE',
    'QRIS',
    'BCA QRIS',
    30,
    'Menara BCA Lt. LG, Jl. M.H. Thamrin No.1, Jakarta Pusat',
    ST_SetSRID(ST_MakePoint(106.8220, -6.1970), 4326)::geography,
    24,
    NOW() - INTERVAL '2 hours',
    NOW() - INTERVAL '20 days',
    NOW()
  ),
  (
    'b0000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000001',
    'TransJakarta Dukuh Atas',
    'TRANSPORTATION',
    'E_WALLET',
    'JakLingko',
    60,
    'Halte Dukuh Atas 1, Jl. Jend. Sudirman, Jakarta Selatan',
    ST_SetSRID(ST_MakePoint(106.8226, -6.2008), 4326)::geography,
    18,
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '22 days',
    NOW()
  ),
  (
    'b0000000-0000-0000-0000-000000000005',
    'a0000000-0000-0000-0000-000000000001',
    'Kopi Tuku Cipete',
    'FOOD_AND_BEVERAGE',
    'CASH',
    NULL,
    30,
    'Jl. Cipete Raya No.7, Cipete Selatan, Jakarta Selatan',
    ST_SetSRID(ST_MakePoint(106.7995, -6.2780), 4326)::geography,
    15,
    NOW() - INTERVAL '3 days',
    NOW() - INTERVAL '18 days',
    NOW()
  ),
  (
    'b0000000-0000-0000-0000-000000000006',
    'a0000000-0000-0000-0000-000000000001',
    'Home',
    'HOUSING_AND_UTILITIES',
    'BANK_TRANSFER',
    'BCA',
    50,
    'Thamrin Residence Tower Bougainville, Jakarta Pusat',
    ST_SetSRID(ST_MakePoint(106.8150, -6.1850), 4326)::geography,
    340,
    NOW() - INTERVAL '6 hours',
    NOW() - INTERVAL '30 days',
    NOW()
  ),
  (
    'b0000000-0000-0000-0000-000000000007',
    'a0000000-0000-0000-0000-000000000001',
    'Starbucks Thamrin',
    'FOOD_AND_BEVERAGE',
    'CREDIT_CARD',
    'Mandiri',
    30,
    'Menara Cakrawala, Jl. M.H. Thamrin No.9, Jakarta Pusat',
    ST_SetSRID(ST_MakePoint(106.8235, -6.1880), 4326)::geography,
    28,
    NOW() - INTERVAL '4 days',
    NOW() - INTERVAL '25 days',
    NOW()
  ),
  (
    'b0000000-0000-0000-0000-000000000008',
    'a0000000-0000-0000-0000-000000000001',
    'Grand Indonesia Shopping Town',
    'SHOPPING',
    'DEBIT_CARD',
    'BCA Debit',
    100,
    'Jl. M.H. Thamrin No.1, Menteng, Jakarta Pusat',
    ST_SetSRID(ST_MakePoint(106.8200, -6.1960), 4326)::geography,
    12,
    NOW() - INTERVAL '2 days',
    NOW() - INTERVAL '24 days',
    NOW()
  )
ON CONFLICT (id) DO UPDATE SET
  spot_name                = EXCLUDED.spot_name,
  category                 = EXCLUDED.category,
  default_payment_method   = EXCLUDED.default_payment_method,
  default_payment_provider = EXCLUDED.default_payment_provider,
  radius_meters            = EXCLUDED.radius_meters,
  address                  = EXCLUDED.address,
  location                 = EXCLUDED.location,
  visit_count              = EXCLUDED.visit_count,
  last_visited_at          = EXCLUDED.last_visited_at,
  updated_at               = NOW();

-- Also create 2 basic spots for the secondary USD user
INSERT INTO public.saved_spots (
  id,
  user_id,
  spot_name,
  category,
  default_payment_method,
  default_payment_provider,
  radius_meters,
  address,
  location,
  visit_count,
  last_visited_at
)
VALUES
  (
    'b0000000-0000-0000-0000-000000000010',
    'a0000000-0000-0000-0000-000000000002',
    'Montgomery St BART Station',
    'TRANSPORTATION',
    'CREDIT_CARD',
    'Apple Pay',
    75,
    'Market St & Montgomery St, San Francisco, CA',
    ST_SetSRID(ST_MakePoint(-122.4010, 37.7893), 4326)::geography,
    30,
    NOW() - INTERVAL '4 hours'
  ),
  (
    'b0000000-0000-0000-0000-000000000011',
    'a0000000-0000-0000-0000-000000000002',
    'Blue Bottle Coffee Sansome',
    'FOOD_AND_BEVERAGE',
    'CREDIT_CARD',
    'Chase Visa',
    30,
    '115 Sansome St, San Francisco, CA',
    ST_SetSRID(ST_MakePoint(-122.4012, 37.7915), 4326)::geography,
    16,
    NOW() - INTERVAL '2 hours'
  )
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- 4. SEED REALISTIC FINANCIAL TRANSACTIONS
-- =============================================================================
-- Timestamps are dynamically pegged relative to CURRENT_DATE so that "Today",
-- "Yesterday", "Past 7 days", and "This Month" remain evergreen and perfectly calibrated.
--
-- Today's Total Spending: Rp 14.000 + Rp 22.000 + Rp 32.000 = Rp 68.000
-- Daily Cap:              Rp 100.000
-- Remaining Today:        Rp 32.000 (Under Cap)
-- =============================================================================

INSERT INTO public.transactions (
  id,
  user_id,
  spot_id,
  amount,
  category,
  payment_method,
  payment_provider,
  notes,
  tags,
  transaction_location,
  transaction_time,
  created_at
)
VALUES
  -- ---------------------------------------------------------------------------
  -- TODAY (Day 0) - Matches Screen 04 Home Dashboard: Total Rp 68.000
  -- ---------------------------------------------------------------------------
  (
    'c0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'Morning commute to Bundaran HI',
    ARRAY['commute', 'transit', 'mrt'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE + INTERVAL '8 hours 14 minutes',
    CURRENT_DATE + INTERVAL '8 hours 14 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000003',
    22000.00,
    'FOOD_AND_BEVERAGE',
    'QRIS',
    'BCA QRIS',
    'Kopi Kenangan Mantan Large',
    ARRAY['coffee', 'beverage', 'morning'],
    ST_SetSRID(ST_MakePoint(106.8220, -6.1970), 4326)::geography,
    CURRENT_DATE + INTERVAL '9 hours 05 minutes',
    CURRENT_DATE + INTERVAL '9 hours 05 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000002',
    32000.00,
    'FOOD_AND_BEVERAGE',
    'QRIS',
    'OVO',
    'Warung Bu Kris SCBD Lunch',
    ARRAY['lunch', 'food', 'scbd'],
    ST_SetSRID(ST_MakePoint(106.8095, -6.2255), 4326)::geography,
    CURRENT_DATE + INTERVAL '12 hours 30 minutes',
    CURRENT_DATE + INTERVAL '12 hours 30 minutes'
  )
ON CONFLICT (id) DO UPDATE SET
  amount           = EXCLUDED.amount,
  category         = EXCLUDED.category,
  notes            = EXCLUDED.notes,
  transaction_time = EXCLUDED.transaction_time;

-- Insert remaining historical & trend transactions
INSERT INTO public.transactions (
  id,
  user_id,
  spot_id,
  amount,
  category,
  payment_method,
  payment_provider,
  notes,
  tags,
  transaction_location,
  transaction_time,
  created_at
)
VALUES
  -- ---------------------------------------------------------------------------
  -- YESTERDAY (Day -1) - Transit & Groceries: Rp 3.500 + Rp 45.000 + Rp 3.500 + Rp 85.000
  -- ---------------------------------------------------------------------------
  (
    'c0000000-0000-0000-0000-000000000004',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000004',
    3500.00,
    'TRANSPORTATION',
    'E_WALLET',
    'JakLingko',
    'TransJakarta Dukuh Atas feeder bus',
    ARRAY['transit', 'busway'],
    ST_SetSRID(ST_MakePoint(106.8226, -6.2008), 4326)::geography,
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '8 hours 20 minutes',
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '8 hours 20 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000005',
    'a0000000-0000-0000-0000-000000000001',
    NULL,
    45000.00,
    'FOOD_AND_BEVERAGE',
    'QRIS',
    'GoPay',
    'Bakmi GM Thamrin lunch set',
    ARRAY['lunch', 'food'],
    NULL,
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '12 hours 45 minutes',
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '12 hours 45 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000006',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000004',
    3500.00,
    'TRANSPORTATION',
    'E_WALLET',
    'JakLingko',
    'TransJakarta commute home',
    ARRAY['transit', 'busway'],
    ST_SetSRID(ST_MakePoint(106.8226, -6.2008), 4326)::geography,
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '17 hours 30 minutes',
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '17 hours 30 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000007',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000008',
    85000.00,
    'SHOPPING',
    'DEBIT_CARD',
    'BCA Debit',
    'Ranch Market Grand Indonesia groceries',
    ARRAY['groceries', 'supermarket'],
    ST_SetSRID(ST_MakePoint(106.8200, -6.1960), 4326)::geography,
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '19 hours 15 minutes',
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '19 hours 15 minutes'
  ),

  -- ---------------------------------------------------------------------------
  -- 2 DAYS AGO (Day -2) - MRT & Tuku Coffee & Cinema
  -- ---------------------------------------------------------------------------
  (
    'c0000000-0000-0000-0000-000000000008',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'MRT Bundaran HI to Istora Mandiri',
    ARRAY['commute', 'transit'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '8 hours 10 minutes',
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '8 hours 10 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000009',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000005',
    20000.00,
    'FOOD_AND_BEVERAGE',
    'CASH',
    NULL,
    'Es Kopi Susu Tetangga Tuku',
    ARRAY['coffee', 'cipete'],
    ST_SetSRID(ST_MakePoint(106.7995, -6.2780), 4326)::geography,
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '15 hours 00 minutes',
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '15 hours 00 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000010',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'MRT Istora Mandiri back to Bundaran HI',
    ARRAY['commute', 'transit'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '18 hours 30 minutes',
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '18 hours 30 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000011',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000008',
    65000.00,
    'ENTERTAINMENT',
    'CREDIT_CARD',
    'Mandiri',
    'CGV Grand Indonesia Movie Ticket',
    ARRAY['movie', 'entertainment'],
    ST_SetSRID(ST_MakePoint(106.8200, -6.1960), 4326)::geography,
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '20 hours 15 minutes',
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '20 hours 15 minutes'
  ),

  -- ---------------------------------------------------------------------------
  -- 3 DAYS AGO (Day -3) - Commute & Starbucks
  -- ---------------------------------------------------------------------------
  (
    'c0000000-0000-0000-0000-000000000012',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'Morning MRT train commute',
    ARRAY['commute', 'transit'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '3 days' + INTERVAL '8 hours 05 minutes',
    CURRENT_DATE - INTERVAL '3 days' + INTERVAL '8 hours 05 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000013',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000007',
    58000.00,
    'FOOD_AND_BEVERAGE',
    'CREDIT_CARD',
    'Mandiri',
    'Starbucks Iced Caramel Macchiato',
    ARRAY['coffee', 'starbucks'],
    ST_SetSRID(ST_MakePoint(106.8235, -6.1880), 4326)::geography,
    CURRENT_DATE - INTERVAL '3 days' + INTERVAL '9 hours 30 minutes',
    CURRENT_DATE - INTERVAL '3 days' + INTERVAL '9 hours 30 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000014',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000004',
    3500.00,
    'TRANSPORTATION',
    'E_WALLET',
    'JakLingko',
    'TransJakarta evening commute',
    ARRAY['transit'],
    ST_SetSRID(ST_MakePoint(106.8226, -6.2008), 4326)::geography,
    CURRENT_DATE - INTERVAL '3 days' + INTERVAL '18 hours 00 minutes',
    CURRENT_DATE - INTERVAL '3 days' + INTERVAL '18 hours 00 minutes'
  ),

  -- ---------------------------------------------------------------------------
  -- 4 DAYS AGO (Day -4) - Commute & Health
  -- ---------------------------------------------------------------------------
  (
    'c0000000-0000-0000-0000-000000000015',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'MRT morning ride',
    ARRAY['commute'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '4 days' + INTERVAL '8 hours 12 minutes',
    CURRENT_DATE - INTERVAL '4 days' + INTERVAL '8 hours 12 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000016',
    'a0000000-0000-0000-0000-000000000001',
    NULL,
    38000.00,
    'HEALTHCARE',
    'QRIS',
    'BCA QRIS',
    'Century Pharmacy vitamins & mask',
    ARRAY['health', 'pharmacy'],
    NULL,
    CURRENT_DATE - INTERVAL '4 days' + INTERVAL '14 hours 20 minutes',
    CURRENT_DATE - INTERVAL '4 days' + INTERVAL '14 hours 20 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000017',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'MRT return trip',
    ARRAY['commute'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '4 days' + INTERVAL '18 hours 15 minutes',
    CURRENT_DATE - INTERVAL '4 days' + INTERVAL '18 hours 15 minutes'
  ),

  -- ---------------------------------------------------------------------------
  -- 5 DAYS AGO (Day -5) - Alert Threshold Breached (Dinner + Commute > 100k cap)
  -- ---------------------------------------------------------------------------
  (
    'c0000000-0000-0000-0000-000000000018',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'MRT Bundaran HI to Senayan',
    ARRAY['commute', 'transit'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '5 days' + INTERVAL '8 hours 10 minutes',
    CURRENT_DATE - INTERVAL '5 days' + INTERVAL '8 hours 10 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000019',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000003',
    24000.00,
    'FOOD_AND_BEVERAGE',
    'QRIS',
    'BCA QRIS',
    'Kopi Kenangan Avocado Coffee',
    ARRAY['beverage'],
    ST_SetSRID(ST_MakePoint(106.8220, -6.1970), 4326)::geography,
    CURRENT_DATE - INTERVAL '5 days' + INTERVAL '10 hours 00 minutes',
    CURRENT_DATE - INTERVAL '5 days' + INTERVAL '10 hours 00 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000020',
    'a0000000-0000-0000-0000-000000000001',
    NULL,
    88000.00,
    'FOOD_AND_BEVERAGE',
    'CREDIT_CARD',
    'Mandiri',
    'Senayan City Friday Dinner Gathering',
    ARRAY['dinner', 'gathering'],
    NULL,
    CURRENT_DATE - INTERVAL '5 days' + INTERVAL '19 hours 30 minutes',
    CURRENT_DATE - INTERVAL '5 days' + INTERVAL '19 hours 30 minutes'
  ),

  -- ---------------------------------------------------------------------------
  -- 6 DAYS AGO (Day -6) - Commute & Kopi Kenangan
  -- ---------------------------------------------------------------------------
  (
    'c0000000-0000-0000-0000-000000000021',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'MRT morning transit',
    ARRAY['transit'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '6 days' + INTERVAL '8 hours 15 minutes',
    CURRENT_DATE - INTERVAL '6 days' + INTERVAL '8 hours 15 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000022',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000003',
    24000.00,
    'FOOD_AND_BEVERAGE',
    'QRIS',
    'BCA QRIS',
    'Kopi Kenangan Duit',
    ARRAY['coffee'],
    ST_SetSRID(ST_MakePoint(106.8220, -6.1970), 4326)::geography,
    CURRENT_DATE - INTERVAL '6 days' + INTERVAL '13 hours 00 minutes',
    CURRENT_DATE - INTERVAL '6 days' + INTERVAL '13 hours 00 minutes'
  ),

  -- ---------------------------------------------------------------------------
  -- HISTORICAL COMMUTE & MONTHLY EXPENSES (Past 2 - 4 Weeks)
  -- ---------------------------------------------------------------------------
  (
    'c0000000-0000-0000-0000-000000000023',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000006',
    450000.00,
    'HOUSING_AND_UTILITIES',
    'BANK_TRANSFER',
    'BCA',
    'Apartment Indihome Internet & Electricity',
    ARRAY['bills', 'utilities'],
    ST_SetSRID(ST_MakePoint(106.8150, -6.1850), 4326)::geography,
    CURRENT_DATE - INTERVAL '10 days' + INTERVAL '10 hours 00 minutes',
    CURRENT_DATE - INTERVAL '10 days' + INTERVAL '10 hours 00 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000024',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'MRT Bundaran HI weekend trip',
    ARRAY['transit'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '12 days' + INTERVAL '11 hours 00 minutes',
    CURRENT_DATE - INTERVAL '12 days' + INTERVAL '11 hours 00 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000025',
    'a0000000-0000-0000-0000-000000000001',
    NULL,
    185000.00,
    'EDUCATION',
    'CREDIT_CARD',
    'Mandiri',
    'TypeScript & Spatial Geo Course (Udemy)',
    ARRAY['education', 'learning'],
    NULL,
    CURRENT_DATE - INTERVAL '15 days' + INTERVAL '16 hours 45 minutes',
    CURRENT_DATE - INTERVAL '15 days' + INTERVAL '16 hours 45 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000026',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000001',
    14000.00,
    'TRANSPORTATION',
    'QRIS',
    'GoPay',
    'MRT Bundaran HI to Blok M',
    ARRAY['transit', 'commute'],
    ST_SetSRID(ST_MakePoint(106.8229, -6.1925), 4326)::geography,
    CURRENT_DATE - INTERVAL '18 days' + INTERVAL '9 hours 00 minutes',
    CURRENT_DATE - INTERVAL '18 days' + INTERVAL '9 hours 00 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000027',
    'a0000000-0000-0000-0000-000000000001',
    'b0000000-0000-0000-0000-000000000004',
    3500.00,
    'TRANSPORTATION',
    'E_WALLET',
    'JakLingko',
    'TransJakarta Corridor 1 commute',
    ARRAY['busway'],
    ST_SetSRID(ST_MakePoint(106.8226, -6.2008), 4326)::geography,
    CURRENT_DATE - INTERVAL '22 days' + INTERVAL '8 hours 30 minutes',
    CURRENT_DATE - INTERVAL '22 days' + INTERVAL '8 hours 30 minutes'
  )
ON CONFLICT (id) DO UPDATE SET
  amount           = EXCLUDED.amount,
  category         = EXCLUDED.category,
  notes            = EXCLUDED.notes,
  transaction_time = EXCLUDED.transaction_time;

-- Sample USD Transactions for Secondary User
INSERT INTO public.transactions (
  id,
  user_id,
  spot_id,
  amount,
  category,
  payment_method,
  payment_provider,
  notes,
  tags,
  transaction_time
)
VALUES
  (
    'c0000000-0000-0000-0000-000000000030',
    'a0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000010',
    4.50,
    'TRANSPORTATION',
    'CREDIT_CARD',
    'Apple Pay',
    'BART Montgomery St morning commute',
    ARRAY['bart', 'transit'],
    CURRENT_DATE + INTERVAL '8 hours 30 minutes'
  ),
  (
    'c0000000-0000-0000-0000-000000000031',
    'a0000000-0000-0000-0000-000000000002',
    'b0000000-0000-0000-0000-000000000011',
    6.75,
    'FOOD_AND_BEVERAGE',
    'CREDIT_CARD',
    'Chase Visa',
    'Blue Bottle Cold Brew & Pastry',
    ARRAY['coffee'],
    CURRENT_DATE + INTERVAL '9 hours 15 minutes'
  )
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- 5. SEED AI QUERY AUDIT LOGS
-- =============================================================================

INSERT INTO public.ai_query_logs (
  id,
  user_id,
  prompt,
  response,
  tokens_used,
  is_out_of_scope,
  created_at
)
VALUES
  (
    'd0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'Can I afford a Rp 50.000 afternoon coffee today?',
    'You have spent Rp 68.000 of your Rp 100.000 daily budget today. You have Rp 32.000 remaining. Spending Rp 50.000 will exceed your daily cap by Rp 18.000.',
    84,
    FALSE,
    CURRENT_DATE + INTERVAL '13 hours 00 minutes'
  ),
  (
    'd0000000-0000-0000-0000-000000000002',
    'a0000000-0000-0000-0000-000000000001',
    'What is my cheapest commute route to SCBD?',
    'Taking the MRT from Bundaran HI to Istora Mandiri costs Rp 7.000 and takes only 8 minutes. It is 70% cheaper and twice as fast as ride-hailing during rush hour.',
    92,
    FALSE,
    CURRENT_DATE - INTERVAL '1 day' + INTERVAL '16 hours 30 minutes'
  ),
  (
    'd0000000-0000-0000-0000-000000000003',
    'a0000000-0000-0000-0000-000000000001',
    'Analyze my weekly commute trends.',
    'Your commute spending is up 12% this week (Rp 245.000 total across 14 trips). You stayed under your daily cap for 6 out of 7 days, with Friday being your only threshold breach.',
    115,
    FALSE,
    CURRENT_DATE - INTERVAL '2 days' + INTERVAL '19 hours 00 minutes'
  )
ON CONFLICT (id) DO UPDATE SET
  prompt      = EXCLUDED.prompt,
  response    = EXCLUDED.response,
  tokens_used = EXCLUDED.tokens_used;

-- =============================================================================
-- 6. DEVELOPER UTILITY FUNCTION: assign_seed_data_to_user
-- =============================================================================
-- Convenience helper allowing developers or QA testers to copy the sample
-- spots and transactions to their personal account in a single query:
--
-- Example usage in Supabase SQL Editor:
--   SELECT assign_seed_data_to_user('YOUR-USER-UUID-HERE');
-- Or for currently authenticated user:
--   SELECT assign_seed_data_to_user(auth.uid());
-- =============================================================================

CREATE OR REPLACE FUNCTION assign_seed_data_to_user(target_user_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_user_exists BOOLEAN;
  v_spot_count INT;
  v_tx_count INT;
BEGIN
  IF target_user_id IS NULL THEN
    RETURN 'Error: target_user_id cannot be null.';
  END IF;

  -- Ensure user exists in public.users or create a default profile row
  SELECT EXISTS(SELECT 1 FROM public.users WHERE user_id = target_user_id) INTO v_user_exists;

  IF NOT v_user_exists THEN
    INSERT INTO public.users (
      user_id,
      email,
      full_name,
      preferred_currency,
      daily_limit,
      weekly_limit,
      monthly_limit
    )
    SELECT
      u.id,
      COALESCE(u.email, 'user@spendspot.app'),
      COALESCE(u.raw_user_meta_data->>'full_name', 'SpendSpot User'),
      'IDR',
      100000.00,
      500000.00,
      2000000.00
    FROM auth.users u
    WHERE u.id = target_user_id
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  -- Copy demo saved_spots to target user
  INSERT INTO public.saved_spots (
    user_id,
    spot_name,
    category,
    default_payment_method,
    default_payment_provider,
    radius_meters,
    address,
    location,
    visit_count
  )
  SELECT
    target_user_id,
    spot_name,
    category,
    default_payment_method,
    default_payment_provider,
    radius_meters,
    address,
    location,
    visit_count
  FROM public.saved_spots
  WHERE user_id = 'a0000000-0000-0000-0000-000000000001'
  ON CONFLICT DO NOTHING;

  GET DIAGNOSTICS v_spot_count = ROW_COUNT;

  -- Copy demo transactions to target user
  INSERT INTO public.transactions (
    user_id,
    amount,
    category,
    payment_method,
    payment_provider,
    notes,
    tags,
    transaction_time
  )
  SELECT
    target_user_id,
    amount,
    category,
    payment_method,
    payment_provider,
    notes,
    tags,
    transaction_time
  FROM public.transactions
  WHERE user_id = 'a0000000-0000-0000-0000-000000000001'
  ON CONFLICT DO NOTHING;

  GET DIAGNOSTICS v_tx_count = ROW_COUNT;

  RETURN 'Successfully populated seed data for user ' || target_user_id::text || ' (' || v_spot_count || ' spots, ' || v_tx_count || ' transactions).';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
