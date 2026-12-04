-- =========================================================================
-- NUTRIFIT AI - PRODUCTION POSTGRESQL DATABASE SCHEMA & ROW LEVEL SECURITY
-- =========================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. USERS & PROFILES
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    email TEXT NOT NULL,
    name TEXT NOT NULL,
    age INT NOT NULL CHECK (age > 0 AND age < 130),
    height_cm NUMERIC(5,2) NOT NULL CHECK (height_cm > 50 AND height_cm < 300),
    weight_kg NUMERIC(5,2) NOT NULL CHECK (weight_kg > 20 AND weight_kg < 500),
    gender TEXT NOT NULL CHECK (gender IN ('male', 'female', 'prefer_not_to_say')),
    activity_level TEXT NOT NULL CHECK (activity_level IN ('sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active')),
    fitness_objective TEXT NOT NULL CHECK (fitness_objective IN ('weight_loss', 'weight_maintenance', 'muscle_gain', 'general_fitness')),
    avatar_url TEXT,
    is_onboarded BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. NUTRITION GOALS
CREATE TABLE IF NOT EXISTS public.nutrition_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    daily_calories INT NOT NULL CHECK (daily_calories >= 800),
    protein_g NUMERIC(6,1) NOT NULL CHECK (protein_g >= 0),
    carbs_g NUMERIC(6,1) NOT NULL CHECK (carbs_g >= 0),
    fat_g NUMERIC(6,1) NOT NULL CHECK (fat_g >= 0),
    fibre_g NUMERIC(6,1) NOT NULL CHECK (fibre_g >= 0),
    water_ml INT NOT NULL CHECK (water_ml >= 500),
    formula TEXT DEFAULT 'mifflin_st_jeor' NOT NULL,
    is_customized BOOLEAN DEFAULT false,
    bmr INT,
    tdee INT,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. FOOD MASTER ITEMS
CREATE TABLE IF NOT EXISTS public.food_items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    hindi_name TEXT,
    category TEXT NOT NULL,
    preparation_state TEXT NOT NULL CHECK (preparation_state IN ('raw', 'cooked', 'boiled', 'fried', 'grilled', 'baked', 'packaged')),
    serving_basis TEXT NOT NULL CHECK (serving_basis IN ('100g', '100ml')),
    standard_portion_grams NUMERIC(6,1) NOT NULL,
    default_display_unit TEXT NOT NULL,
    nutrients_per_reference JSONB NOT NULL,
    serving_conversions JSONB NOT NULL DEFAULT '[]'::jsonb,
    image_url TEXT NOT NULL,
    source_attribution TEXT NOT NULL CHECK (source_attribution IN ('IFCT', 'USDA', 'Verified_Brand_Label')),
    brand_name TEXT,
    barcode TEXT UNIQUE,
    tags TEXT[] DEFAULT '{}',
    is_verified BOOLEAN DEFAULT true,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. USER PERSONALIZED DEFAULT FOODS ("My Daily Foods")
CREATE TABLE IF NOT EXISTS public.user_default_foods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    food_item_id TEXT REFERENCES public.food_items(id) ON DELETE CASCADE NOT NULL,
    default_quantity NUMERIC(6,1) NOT NULL CHECK (default_quantity > 0),
    default_unit TEXT NOT NULL,
    preset_name TEXT,
    is_favorite BOOLEAN DEFAULT true,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_user_food_preset UNIQUE (user_id, food_item_id, preset_name)
);

-- 6. MEAL TEMPLATES ("My Meal Routine")
CREATE TABLE IF NOT EXISTS public.meal_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'snacks', 'dinner')),
    description TEXT,
    is_favorite BOOLEAN DEFAULT false,
    applicable_days INT[],
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.meal_template_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    template_id UUID REFERENCES public.meal_templates(id) ON DELETE CASCADE NOT NULL,
    food_item_id TEXT REFERENCES public.food_items(id) ON DELETE CASCADE NOT NULL,
    quantity NUMERIC(6,1) NOT NULL CHECK (quantity > 0),
    unit TEXT NOT NULL,
    sort_order INT DEFAULT 1 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 7. DAILY FOOD LOGS
CREATE TABLE IF NOT EXISTS public.daily_food_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    food_item_id TEXT REFERENCES public.food_items(id) ON DELETE RESTRICT NOT NULL,
    meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'snacks', 'dinner')),
    log_date DATE NOT NULL,
    quantity NUMERIC(6,1) NOT NULL CHECK (quantity > 0),
    unit TEXT NOT NULL,
    grams_equivalent NUMERIC(6,1) NOT NULL,
    nutrients JSONB NOT NULL,
    source TEXT NOT NULL CHECK (source IN ('manual', 'default_food', 'meal_routine', 'ai_vision', 'barcode')),
    notes TEXT,
    logged_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 8. WATER LOGS
CREATE TABLE IF NOT EXISTS public.water_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    log_date DATE NOT NULL,
    amount_ml INT NOT NULL CHECK (amount_ml > 0),
    logged_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 9. WEIGHT HISTORY
CREATE TABLE IF NOT EXISTS public.weight_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    date DATE NOT NULL,
    weight_kg NUMERIC(5,2) NOT NULL CHECK (weight_kg > 20 AND weight_kg < 500),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT unique_user_weight_date UNIQUE (user_id, date)
);

-- =========================================================================
-- INDEXES FOR PERFORMANCE
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_food_items_category ON public.food_items(category);
CREATE INDEX IF NOT EXISTS idx_food_items_barcode ON public.food_items(barcode);
CREATE INDEX IF NOT EXISTS idx_user_default_foods_user ON public.user_default_foods(user_id);
CREATE INDEX IF NOT EXISTS idx_meal_templates_user ON public.meal_templates(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_food_logs_user_date ON public.daily_food_logs(user_id, log_date);
CREATE INDEX IF NOT EXISTS idx_water_logs_user_date ON public.water_logs(user_id, log_date);
CREATE INDEX IF NOT EXISTS idx_weight_history_user_date ON public.weight_history(user_id, date);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =========================================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nutrition_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_default_foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meal_template_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_food_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.water_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weight_history ENABLE ROW LEVEL SECURITY;

-- 1) Food Items: Everyone can view verified food items
CREATE POLICY "Public read access for verified food items"
ON public.food_items FOR SELECT USING (true);

-- 2) User Profile: User can read and update their own profile only
CREATE POLICY "Users can manage own profile"
ON public.user_profiles FOR ALL USING (auth.uid() = user_id);

-- 3) Nutrition Goals: User can manage own goals
CREATE POLICY "Users can manage own goals"
ON public.nutrition_goals FOR ALL USING (auth.uid() = user_id);

-- 4) Default Foods: User can manage own default food quantities
CREATE POLICY "Users can manage own default foods"
ON public.user_default_foods FOR ALL USING (auth.uid() = user_id);

-- 5) Meal Templates: User can manage own meal routines
CREATE POLICY "Users can manage own meal templates"
ON public.meal_templates FOR ALL USING (auth.uid() = user_id);

-- 6) Daily Food Logs: User can manage own food logs
CREATE POLICY "Users can manage own food logs"
ON public.daily_food_logs FOR ALL USING (auth.uid() = user_id);

-- 7) Water Logs: User can manage own water logs
CREATE POLICY "Users can manage own water logs"
ON public.water_logs FOR ALL USING (auth.uid() = user_id);

-- 8) Weight History: User can manage own weight records
CREATE POLICY "Users can manage own weight history"
ON public.weight_history FOR ALL USING (auth.uid() = user_id);
