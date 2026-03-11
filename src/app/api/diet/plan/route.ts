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

    // Fetch food entries from today to provide context to Gemini
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const todayLog = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId, date: today } },
      include: { foods: true }
    });

    // Provide previous days food for context as well if they exist
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const pastLogs = await prisma.dailyLog.findMany({
      where: {
        userId,
        date: { gte: yesterday }
      },
      include: { foods: true },
      orderBy: { date: "desc" }
    });

    let recentFoodsText = "";
    if (pastLogs.length > 0) {
      recentFoodsText = pastLogs.map(log => 
        `Date: ${log.date.toISOString().split('T')[0]}\nMeals eaten: \n` + 
        log.foods.map(f => `- ${f.name} (${f.estimatedCalories} kcal, ${f.proteinG}g protein)`).join("\n")
      ).join("\n\n");
    }

    const prompt = `
You are an expert AI Diet Planner. Generate a single personalized daily diet plan for the user.
Return ONLY a valid JSON object without any markdown wrapping. The JSON must have the following structure:
{
  "calories": number (daily target),
  "proteinG": number,
  "carbsG": number,
  "fatG": number,
  "notes": "string explaining why you recommended this plan today, and suggesting 3 specific meals (Breakfast, Lunch, Dinner) keeping their priorities in mind."
}

User Profile details:
- Weight: ${user.weight}kg
- Height: ${user.height}cm
- Age: ${user.age}
- Goal: ${user.goal}
- Diet Priority (crucial): ${user.dietPriority || "No specific priorities."}

Recent meals context (Pay close attention to this!):
${recentFoodsText || "No recent meals logged."}

Rules:
1. If the user ate unhealthy high-calorie meals recently (e.g. pizza, junk food), automatically adjust today's macros to be lower in calories and higher in protein.
2. The plan should be realistic based on their stated goal (${user.goal}).
3. Strongly adhere to their Diet Priority. For example, if they say 'home cooked Indian food', you MUST suggest idli, dal, roti, sabzi, etc. in the notes.
4. Explain your adjustment and list the meals in the "notes" field.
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
    const newDietPlan = await prisma.dietPlan.create({
      data: {
        userId,
        calories: planData.calories,
        proteinG: planData.proteinG,
        carbsG: planData.carbsG,
        fatG: planData.fatG,
        notes: planData.notes,
        date: targetDate
      }
    });

    return NextResponse.json({ dietPlan: newDietPlan });
  } catch (error) {
    console.error("POST /api/diet/plan error:", error);
    return NextResponse.json({ error: "Failed to generate AI diet plan" }, { status: 500 });
  }
}
