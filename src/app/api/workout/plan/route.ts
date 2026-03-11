import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { userId, date } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const targetDate = date ? new Date(date) : new Date();
    targetDate.setUTCHours(0, 0, 0, 0);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch past workouts (last 7 days from targetDate)
    const sevenDaysAgo = new Date(targetDate);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const pastLogs = await prisma.dailyLog.findMany({
      where: {
        userId,
        date: { gte: sevenDaysAgo }
      },
      include: { workouts: true },
      orderBy: { date: "asc" }
    });

    let workoutHistoryText = "";
    if (pastLogs.length > 0) {
      workoutHistoryText = pastLogs.map(log => {
        if (log.workouts.length === 0) return `Date: ${log.date.toISOString().split('T')[0]}\nSkipped/No Workout`;
        return `Date: ${log.date.toISOString().split('T')[0]}\nWorkouts:\n` + 
          log.workouts.map(w => `- ${w.activity} (${w.durationMinutes} mins)`).join("\n");
      }).join("\n\n");
    }

    const prompt = `
You are an expert AI Personal Trainer. Generate a personalized workout plan for the user for the selected date.
Return ONLY a valid JSON object without any markdown wrapping. The JSON must have the following structure:
{
  "activity": "string (e.g., 'Full Body Strength' or 'Active Recovery' or 'Rest Day')",
  "duration": number (expected minutes, or 0 if rest),
  "notes": "string explaining exactly what exercises to do, or why this plan was chosen based on their history and environment"
}

User Profile details:
- Weight: ${user.weight}kg
- Height: ${user.height}cm
- Age: ${user.age}
- Goal: ${user.goal}
- Activity Level: ${user.activityLevel}
- Preferred Workout Days/Week: ${user.workoutDays}
- Workout Priority / Environment: ${user.workoutPriority || "No preference"}

Recent Workout History (Last 7 days):
${workoutHistoryText || "No recent workouts logged online."}

Rules:
1. If the user skipped a planned workout recently, dynamically adjust. For example, if they skipped 'Leg Day', maybe today should be Leg Day.
2. If they have worked out many days in a row, suggest a active recovery or Rest Day.
3. Be specific in the notes about what they should do (e.g. "Do 3 sets of 10 squats...").
4. **Adhere to their Workout Priority**. If they say "Gym", suggest machines/weights. If they say "outdoor jogging track", suggest running intervals or outdoor calisthenics.
5. The intensity should match their stated Goal and Activity Level.
    `;

    // Initialize Gemini
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    let rawText = response.text || "";
    rawText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();

    if (!rawText) {
      throw new Error("Empty response from AI");
    }

    const planData = JSON.parse(rawText);

    // Save to database
    const newWorkoutPlan = await prisma.workoutPlan.create({
      data: {
        userId,
        activity: planData.activity,
        duration: planData.duration,
        notes: planData.notes,
        date: targetDate
      }
    });

    return NextResponse.json({ workoutPlan: newWorkoutPlan });
  } catch (error) {
    console.error("POST /api/workout/plan error:", error);
    return NextResponse.json({ error: "Failed to generate AI workout plan" }, { status: 500 });
  }
}
