# Weight Management System (AuraWeight)

A comprehensive, AI-powered weight management and health tracking system. No authentication is required – all features are immediately accessible under a single default user profile (`userId = 1`).

---

## 1. Project Outputs & Status

The project has been fully developed, compiled, and verified:
* **Database Status**: PostgreSQL database `weight_management` created on `localhost:5432` with all schemas in sync.
* **Database Seed**: Pre-populated with 30 days of realistic history (weight logs descending from 85kg to 81kg, water glasses, step counts, meal logs, exercise work, fasting countdowns, mood check-ins, achievements, and notifications).
* **Backend NestJS App**: Compiles successfully with zero TypeScript errors. Configured on port `5000` with global exception formatting, pipes, and CORS.
* **Frontend React App**: Compiles successfully to a production-ready bundle. Integrates TanStack Query, Recharts, jsPDF, Papa Parse, and custom CSS variables for light/dark mode.
* **Git Status**: Git repository initialized with all code committed.

---

## 2. API Endpoints Map (Prefix: `/api/v1`)

### User Profile & BMI
* `GET /profile` – View default user profile settings.
* `PUT /profile` – Update name, goal weight, activity level, and diet preference.
* `GET /bmi` – View dynamic Body Mass Index (BMI) value, category, and healthy range.

### Weight & Goal Tracking
* `GET /weight` – List weight logs sorted by date descending.
* `POST /weight` – Log new weight and update user profile's current weight.
* `DELETE /weight/:id` – Delete a weight log and reset profile weight.
* `GET /weight/stats` – View stats (min, max, average weight, net weight loss, and trend direction).
* `GET /goals` – View active weight target goal.
* `POST /goals` – Set a new target weight, date, and weekly target rate.
* `PUT /goals/:id` – Update or deactivate a goal.
* `GET /goals/progress` – View percentage goal completion, remaining weight, and remaining days.

### Nutrition & Calories
* `GET /calories` – View today's remaining calories, calories consumed, calories burned, consumed macros, and target macros based on diet preferences.
* `GET /food` – Search the food catalog by name.
* `GET /food/barcode/:code` – Query food items by barcode.
* `POST /food` – Log custom food items.
* `GET /meals` – View today's logged breakfast, lunch, dinner, and snack items.
* `POST /meals` – Log meal consumption (quantity × serving size calories).
* `DELETE /meals/:id` – Delete a meal entry.

### Exercise & Steps
* `GET /exercise-types` – List exercises by category (Running, Walking, Gym, Yoga, etc.).
* `GET /exercise` – View today's logged workouts.
* `POST /exercise` – Log active workouts (calculates calories burned using MET values).
* `DELETE /exercise/:id` – Delete workout log.
* `GET /water` – View today's water glass log (standard glass = 250ml).
* `POST /water` – Increment (+1 glass, +2 glasses) or decrement today's hydration.
* `GET /water/history` – View last 14 days of water intake.
* `GET /steps` – View today's steps, distance (km), and calories burned.
* `POST /steps` – Log steps today.
* `GET /steps/weekly` – View weekly step counts for charts.

### Wellness, Reports, & Admin
* `GET /measurements` – View body measurements history.
* `GET /measurements/latest` – View latest waist, hips, chest, and body fat.
* `POST /measurements` – Log body measurements.
* `GET /fasting` – View active fasting timer.
* `POST /fasting/start` – Start a fasting countdown.
* `PUT /fasting/stop` – Stop active fast and save duration (hours).
* `GET /fasting/history` – View completed fasts.
* `GET /mood` – View today's mood check-in.
* `POST /mood` – Log mood, stress level, sleep duration, and wellness notes.
* `GET /mood/history` – View weekly mood charts data.
* `GET /reports/weekly` | `/monthly` | `/yearly` – View archived progress reports.
* `POST /reports/generate` – Aggregate logs and compile a new report.
* `GET /achievements` – View unlocked and locked badges.
* `GET /notifications` – View notifications/reminders list.
* `PATCH /notifications/:id` – Mark notification read.
* `DELETE /notifications` – Clear notification center.
* `GET /admin/analytics` – View total items logged, average weight loss, and active days counts.

### AI Coach (GPT-4o)
* `POST /ai/chat` – Chat with the wellness coach.
* `GET /ai/meal-suggest` – Suggest customized daily menus based on remaining calorie budgets.
* `GET /ai/workout-suggest` – Suggest routines matching weight goals and activity levels.

---

## 3. Tech Stack

### Backend
* **Runtime**: Node.js
* **Framework**: NestJS + TypeScript
* **ORM**: Prisma ORM 5.22.0
* **Database**: PostgreSQL 18
* **AI Integration**: OpenAI SDK (`gpt-4o`)
* **Validation**: class-validator + class-transformer + Zod

### Frontend
* **Build tool**: Vite + TypeScript
* **Library**: React 19
* **State & Caching**: TanStack React Query v5
* **Visual Charts**: Recharts
* **PDF Export**: jsPDF
* **CSV Export**: Papa Parse
* **Styling**: Vanilla CSS (CSS variables, responsive layouts, dark/light theme support)

---

## 4. Setup and Run Instructions

### 1. Database Setup
Make sure PostgreSQL is running on port `5432` with username `postgres` and password `postgrespassword`.

### 2. Run Backend API
Navigate to the `backend` folder, install dependencies, run migrations, seed data, and start the server:
```bash
cd backend
npm install
npx prisma db push
npx prisma db seed
npm run start:dev
```
The NestJS server will start on [http://localhost:5000/api/v1](http://localhost:5000/api/v1).

### 3. Run Frontend UI
In a separate terminal, navigate to the `frontend` folder, install dependencies, and launch Vite:
```bash
cd frontend
npm install
npm run dev
```
The frontend application will open on [http://localhost:5173](http://localhost:5173).
