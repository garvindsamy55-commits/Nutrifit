# NutriFit AI – Personalized AI Nutrition Tracking Mobile Application

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-VERCEL-00D8FF?style=for-the-badge&logo=vercel&logoColor=white)](https://nutrifit-ai-azure.vercel.app/)

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React Native](https://img.shields.io/badge/React_Native-Expo_SDK_52-20232A?style=flat&logo=react&logoColor=61DAFB)](https://expo.dev/)
[![Supabase](https://img.shields.io/badge/Backend-Supabase_PostgreSQL-3ECF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tests](https://img.shields.io/badge/Tests-25%20Passed%20(100%25)-brightgreen)](https://jestjs.io/)

NutriFit AI is an intelligent nutrition tracking application designed for fitness enthusiasts, gym beginners, athletes, and anyone who wants to take control of their daily nutrition. It combines the food discovery experience of modern delivery applications with the fitness analytics of premium health applications.

---

## 📸 Screenshots

| Home Dashboard | 1-Tap Daily Foods & Meals |
| :---: | :---: |
| ![Home Dashboard](assets/screenshots/home-dashboard.jpg) | ![1-Tap Daily Foods & Meals](assets/screenshots/daily-foods-meals.jpg) |

| Verified Food Discovery | Progress & Analytics |
| :---: | :---: |
| ![Verified Food Discovery](assets/screenshots/discover-food.jpg) | ![Progress & Analytics](assets/screenshots/progress-analytics.jpg) |

---

## 🌟 Key Product Differentiator: Personalized Default Food Quantity System

In conventional calorie tracking applications, logging staple foods requires repetitively searching and typing portions (e.g. typing "2 eggs", "33 g whey", "250 g cooked rice") every single day. 

NutriFit AI eliminates this friction with the **Personalized Default Food Quantity System**:
- Users configure their regular food portions once in **"My Daily Foods"** (e.g. *Whey Protein Isolate – 33 g*, *Boiled Eggs – 2 pieces*, *Toned Milk – 200 ml*, *Cooked Rice – 250 g*).
- With **1 tap**, the configured portion is logged into the current meal.
- All macro- and micronutrients are calculated automatically using the verified centralized Nutrition Engine.
- Optional portion overrides and unit switches are available when needed.
- Saved permanently in the user's account and synchronized locally with offline-first persistence.

---

## 📱 Features Overview

### 1. Home Dashboard
- **Personalized Header**: Greets user with their name and selected date.
- **Circular Calorie Ring**: Visualizes Consumed, Target, and Remaining calories with an SVG gradient ring.
- **Macronutrient Breakdown**: Dedicated cards for **Protein**, **Carbohydrates**, **Fat**, and **Dietary Fibre** with progress bars and percentage targets.
- **Hydration Tracker**: Tracks daily water intake against targets with instant quick-add buttons (`+150 ml`, `+250 ml`, `+500 ml`, and `Custom`).
- **1-Tap "My Daily Foods" Scroller**: Horizontal quick-log bar for instant logging of daily staples.
- **Meal Sections**: Categorized sections for **Breakfast**, **Lunch**, **Evening Snacks**, and **Dinner** with item details and deletion/undo support.

### 2. AI Food Image Recognition & Portion Estimation
- **Camera & Gallery Integration**: Capture meal photos directly using the native camera or select existing images.
- **Multimodal AI Analysis**: Identifies food name, category, preparation state, estimated portion weight (g) / volume (ml), calories, protein, carbs, fat, fibre, and sugar.
- **Scientific Portion Heuristics**: Detects reference objects (standard 26cm dining plate, bowl, spoon, cutlery) to anchor volume calculations.
- **Separation of Tasks**: Treats Food Recognition and Portion Estimation as distinct challenges.
- **Confirmation & Safety Guardrail**: Never claims 100% certainty for image estimations. Presents a confirmation modal where users can inspect confidence ratings (High / Medium / Uncertain) and fine-tune portions with an interactive stepper before logging.
- **Database Anchoring**: Resolves detected items against verified composition tables rather than blindly trusting LLM hallucinations.
- **Manual Fallback**: Quick button to search the food database manually if identification is ambiguous.
- **Barcode & Label Scanner**: Built-in barcode scanner mode and nutrition label OCR scanning.

### 3. Personalized Daily Meal Routines ("My Meal Routine")
- Pre-configured recurring templates:
  - **My Breakfast**: 2 whole eggs, 50 g rolled oats, 200 ml cow milk.
  - **My Lunch**: 250 g cooked rice, 100 g boiled soya chunks, 150 g curd.
  - **My Post-Workout**: 33 g whey protein isolate, 1 fresh banana.
  - **My Dinner**: 150 g grilled chicken breast, 180 g yellow moong dal.
- **1-Tap Logging**: Adds all constituent items and aggregates their complete nutritional profile in a single tap.

### 4. Verified Food Discovery & Database
- Prioritizes Indian fitness foods and whole foods based on the **Indian Food Composition Tables (IFCT 2017)** and **USDA FoodData Central**.
- **Critical Distinction Between Raw & Cooked States**:
  - *100 g Raw Rice* (360 kcal, 6.8g protein, 78.9g carbs) vs. *100 g Cooked Rice* (130 kcal, 2.7g protein, 28.2g carbs).
  - *30 g Dry Soya Chunks* (~104 kcal, 15.6g protein) vs. *100 g Boiled Soya Chunks* (115 kcal, 17.3g protein).
  - Separate records for *Raw Whole Eggs* vs. *Boiled Eggs* vs. *Egg Whites*.
  - Separate records for *Raw Chicken Breast* vs. *Grilled Chicken Breast*.
- Filter by categories: Eggs, Dairy, Protein Supplements, Rice & Grains, Oats & Cereals, Pulses & Legumes, Fruits, Vegetables, Meat & Seafood, Breads, Nuts & Seeds.
- Multi-lingual search supporting English and Hindi (e.g. *पनीर*, *अंडा*, *दही*, *दाल*).

### 5. Centralized Nutrition Calculation Engine
- Standard formula:
  $$\text{Consumed Nutrient} = \frac{\text{Nutrient per } 100\text{g} \times \text{Consumed Weight in g}}{100}$$
- Deterministic, unit-tested calculation with floating-point rounding.
- Converts units (`piece`, `scoop`, `slice`, `cup`, `bowl`, `ml`, `g`) to actual gram equivalents using verified food densities.

### 6. Personalized Fitness Goals & TDEE
- **Mifflin-St Jeor Formula** calculates Basal Metabolic Rate (BMR) from age, weight, height, and gender:
  - Men: $\text{BMR} = 10 \times \text{weight} + 6.25 \times \text{height} - 5 \times \text{age} + 5$
  - Women: $\text{BMR} = 10 \times \text{weight} + 6.25 \times \text{height} - 5 \times \text{age} - 161$
- Physical Activity Multipliers ($1.2\times$ to $1.9\times$) determine Total Daily Energy Expenditure (TDEE).
- Tailored objectives: Weight Loss (healthy 400 kcal deficit), Muscle Gain (300 kcal surplus + 2.0g/kg protein), Weight Maintenance, General Fitness.
- Transparent formula transparency with manual target override.

### 7. Progress & Analytics Dashboard
- Daily, Weekly, and Monthly view filters.
- Weekly calorie compliance bar chart.
- Protein and macronutrient consistency tracking.
- Bodyweight tracking chart with date-stamped records.

### 8. Premium UI/UX Design System
- Modern, fitness-oriented interface inspired by premium health applications.
- **Color Palette**:
  - Primary: Deep purple (`#6C4CE8`)
  - Secondary: Dark navy (`#15152B`)
  - Accent: Vibrant lime (`#B8F56A`)
  - Background: Soft off-white (`#F7F7FB`) / Dark mode background (`#0D0D18`)
  - Macro colors: Protein (`#FF5722`), Carbs (`#2563EB`), Fat (`#F59E0B`), Fibre (`#10B981`), Water (`#0284C7`).
- Full support for both **Dark Mode** and **Light Mode** with instant toggle.
- Bottom Navigation: **Home**, **Food**, **Add (+)**, **Progress**, **Profile**.

---

## 🏗️ Project Architecture

```
NUTRIFIT-AI/
├── assets/                       # Icons, adaptive icons, splash screens
├── dist/                         # Compiled production web bundle
├── src/
│   ├── types/                    # Pure TypeScript type contracts
│   │   ├── food.ts               # FoodItem, UserDefaultFoodQuantity, ServingUnitType
│   │   ├── nutrition.ts          # CalculatedNutrients, DailyNutritionSummary
│   │   ├── user.ts               # UserProfile, NutritionGoals, WeightRecord
│   │   ├── meal.ts               # FoodLogEntry, MealGroup, WaterLogEntry
│   │   ├── template.ts           # MealRoutineTemplate, MealTemplateItem
│   │   ├── ai.ts                 # DetectedFoodCandidate, FoodRecognitionResult
│   │   └── database.ts           # Supabase PostgreSQL Database types
│   ├── constants/
│   │   └── colors.ts             # Light & Dark theme palettes, macro colors
│   ├── services/
│   │   ├── nutrition/
│   │   │   ├── engine.ts         # Core NutritionEngine with precision formulas
│   │   │   ├── tdee.ts           # Mifflin-St Jeor BMR & TDEE calculators
│   │   │   └── units.ts          # Unit to gram conversion helpers
│   │   ├── seed/
│   │   │   ├── indianFoods.ts    # Verified nutritional seed data (IFCT & USDA)
│   │   │   └── foodDatabase.ts   # In-memory searchable database service
│   │   ├── db/
│   │   │   ├── supabaseClient.ts # Supabase client with auth storage
│   │   │   └── localStore.ts     # Offline-first persistence with AsyncStorage
│   │   └── ai/
│   │       ├── visionService.ts  # Multimodal AI vision integration & heuristics
│   │       ├── promptTemplates.ts# Clinical vision prompt & output JSON schema
│   │       ├── barcodeService.ts # Barcode registry and lookup
│   │       └── schema.ts         # Strict AI output validation
│   ├── context/
│   │   ├── ThemeContext.tsx      # Dark/Light mode theme state
│   │   ├── AuthContext.tsx       # User authentication and profile state
│   │   ├── NutritionContext.tsx  # Master nutrition, logs, routines & water store
│   │   └── ToastContext.tsx      # In-app interactive toasts with Undo support
│   ├── components/
│   │   ├── common/               # Button, Card, Badge, Input, Toast
│   │   ├── nutrition/            # CalorieRing, MacroCard, HydrationCard
│   │   ├── food/                 # FoodCard, DefaultFoodBadge, MealCard, PortionSelectorModal
│   │   └── ai/                   # FoodScanResultModal, CameraViewFinder
│   ├── screens/
│   │   ├── home/HomeScreen.tsx
│   │   ├── food/FoodDiscoveryScreen.tsx
│   │   ├── food/MyDailyFoodsScreen.tsx
│   │   ├── food/MealRoutineTemplatesScreen.tsx
│   │   ├── scanner/AiScannerScreen.tsx
│   │   ├── progress/ProgressScreen.tsx
│   │   └── profile/ProfileScreen.tsx
│   ├── navigation/
│   │   ├── TabNavigator.tsx      # Bottom navigation bar with elevated center (+)
│   │   └── RootNavigator.tsx     # Native stack navigation
│   ├── __tests__/                # Comprehensive Jest unit test suite
│   │   ├── nutritionEngine.test.ts
│   │   ├── defaultFoodAndRoutines.test.ts
│   │   └── aiRecognitionValidation.test.ts
│   └── App.tsx                   # Main root entry point
├── supabase/
│   └── schema.sql                # Complete PostgreSQL DDL with RLS policies
├── package.json
├── tsconfig.json
└── app.json
```

---

## 🗄️ Database Schema & Security (PostgreSQL & Supabase RLS)

The complete SQL migration script is located in `supabase/schema.sql`.

### Tables:
1. `user_profiles`: User demographics (age, height, weight, gender, activity level, fitness objective).
2. `nutrition_goals`: Calorie and macronutrient targets, formula metadata, BMR and TDEE.
3. `food_items`: Master nutritional profiles per 100g/ml reference basis, preparation states, and source attributions.
4. `user_default_foods`: **Personalized Default Food Quantities ("My Daily Foods")** per user.
5. `meal_templates` & `meal_template_items`: **Personalized Daily Meal Routines** per user.
6. `daily_food_logs`: Historical timestamped food logs with calculated nutrients and log sources.
7. `water_logs`: Hydration entries per user and date.
8. `weight_history`: Bodyweight progress records.

### Row Level Security (RLS):
Every table is protected with strict Row Level Security policies ensuring complete tenant isolation:
- `food_items` has public read access.
- All user-specific tables (`user_profiles`, `nutrition_goals`, `user_default_foods`, `meal_templates`, `daily_food_logs`, `water_logs`, `weight_history`) enforce `auth.uid() = user_id`.

---

## 🧪 Unit Testing Results

The application includes unit tests verifying the calculation engine, default quantity system, meal templates, and AI vision schema validation:

```bash
npm test
```

### Test Output:
```
PASS src/__tests__/defaultFoodAndRoutines.test.ts
  Personalized Default Food Quantity System ("My Daily Foods")
    √ User default library contains all 8 required staples with exact quantities (3 ms)
    √ Instant 1-tap logging of Whey Protein 33g computes exact nutrition without re-entering (2 ms)
  Personalized Daily Meal Routines ("My Meal Routine")
    √ Breakfast template combines 2 whole eggs, 50g oats, 200ml milk (3 ms)
    √ Lunch template combines 250g cooked rice, 100g boiled soya, 150g curd (1 ms)

PASS src/__tests__/nutritionEngine.test.ts
  NutritionEngine Calculations
    √ User scenario: 2 Whole Boiled Eggs calculation (2 ms)
    √ User scenario: 33 g Whey Protein Isolate calculation (1 ms)
    √ User scenario: 200 ml Cow Milk calculation (1 ms)
    √ User scenario: 250 g Cooked Rice calculation (1 ms)
    √ User scenario: 50 g Rolled Oats calculation (1 ms)
    √ CRITICAL: Distinct Raw vs Cooked Rice values must not collide (2 ms)
    √ CRITICAL: Distinct Raw vs Boiled Soya Chunks (1 ms)
    √ Nutrient aggregation across a full meal (2 ms)
  TDEE & Personalized Fitness Goal Engine
    √ Mifflin-St Jeor calculation for a 25yo male, 75kg, 178cm (1 ms)
    √ Muscle gain goal generates calorie surplus and 2.0g/kg protein target (2 ms)
    √ Weight loss goal respects safe calorie deficit floor (1 ms)
  Unit & Serving Resolution
    √ Resolves custom piece weights correctly (1 ms)
    √ Formats quantity strings legibly (1 ms)

PASS src/__tests__/aiRecognitionValidation.test.ts
  AI Food Recognition Validation & Heuristics
    √ Validates multimodal JSON output schema correctly (2 ms)
    √ Flags lower confidence detections with medium/uncertain portion confidence (1 ms)
    √ Rejects invalid non-object input gracefully (1 ms)
  Barcode Scanner & Catalog Lookup
    √ Finds Optimum Nutrition Whey Isolate barcode accurately (1 ms)
    √ Finds Amul Toned Milk barcode accurately (1 ms)
    √ Returns undefined for unknown barcode without throwing (1 ms)
  Food Database Multi-Lingual & Category Search
    √ Searches by Hindi name successfully (1 ms)
    √ Filters by categories correctly (1 ms)

Test Suites: 3 passed, 3 total
Tests:       25 passed, 25 total
Snapshots:   0 total
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ or v20+)
- npm or pnpm or yarn
- Expo CLI

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Provide your Supabase URL and Anon Key, plus optional Gemini API key for live multimodal analysis:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_GEMINI_API_KEY=your-gemini-vision-api-key
```
> **Note**: Even if no external credentials are provided, NutriFit AI runs with full local offline persistence, pre-seeded Indian fitness staples, and realistic vision estimation.

### 3. Running the App
- **Start Expo Development Server**:
  ```bash
  npm start
  ```
- **Run on Android**:
  ```bash
  npm run android
  ```
- **Run on iOS**:
  ```bash
  npm run ios
  ```
- **Run in Web Browser**:
  ```bash
  npm run web
  ```

---

## ⚠️ Known Limitations & Medical Disclaimer

1. **Portion Estimation from 2D Images**:
   - Single 2D photographs cannot capture volumetric 3D density (e.g. food packed below the surface, irregular food geometry, hidden cooking oil).
   - NutriFit AI addresses this by providing portion confirmation dialogs and portion adjustment steppers, anchoring AI findings against calibrated reference tableware.
2. **Medical Disclaimer**:
   - All calorie and macronutrient targets calculated by the Mifflin-St Jeor formula are statistical scientific estimations, not medical or clinical prescriptions. Users with specific medical conditions should consult a certified healthcare professional.
