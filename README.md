# AuraFitness AI - Natural Language Fitness Tracker

Welcome to **AuraFitness**, a modern AI-powered fitness tracking application built with Next.js 15 (App Router).

## 🚀 Features
- **Single AI Prompt Input**: Just type what you did or ate (e.g., *"Ran 3km in 20 min this morning. Had a 3 egg omelet with cheese."*) and Gemini AI extracts workouts, macros, and weight seamlessly.
- **Beautiful UI Dashboard**: Real-time charts for Weight Trends & Calories Burned, inspired by Apple Health & MyFitnessPal.
- **Automated Nutrition Estimation**: The AI automatically estimates calories, protein, carbs, and fat based on the meal you input.
- **Fully Responsive**: Built seamlessly with Tailwind CSS 4.0 using Shadcn UI design semantics.

## 🛠️ Tech Stack
- **Framework**: Next.js 15 (React 19, TypeScript)
- **Styling**: Tailwind CSS v4, Lucide Icons, Custom Premium Components
- **Database**: Prisma ORM, SQLite (Optimized for Local Development MVP)
- **Charts**: Recharts (Responsive area and bar charts)
- **AI**: Google Gemini API (`@google/genai`)

## ⚙️ How to Run

1. **Set your Gemini API Key:**
   Create a `.env.local` file in the root directory and add your Google Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

2. **Start the Development Server:**
   ```bash
   npm run dev
   ```

3. **Enjoy!**
   Open [http://localhost:3000](http://localhost:3000) and click **Get Started**. A demo user will automatically be provisioned, and you'll be dropped into your powerful new dashboard!

## 💾 Migrating to PostgreSQL
As requested in your prompt, you can seamlessly migrate this prototype to PostgreSQL:
1. Open `prisma/schema.prisma`.
2. Change `provider = "sqlite"` to `provider = "postgresql"`.
3. Add a `DATABASE_URL` environment variable containing your PostgreSQL connection string to your `.env` file.
4. Run `npx prisma db push` to generate your Postgres database!
