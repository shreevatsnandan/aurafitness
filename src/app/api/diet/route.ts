import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");
    const dateQuery = searchParams.get("date");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const targetDate = dateQuery ? new Date(dateQuery) : new Date();
    targetDate.setUTCHours(0, 0, 0, 0);

    // Get log with foods for this specific date
    const targetLog = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId, date: targetDate } },
      include: { foods: true }
    });

    // Get active DietPlan for this date (find first plan created ON or BEFORE this date)
    const dietPlan = await prisma.dietPlan.findFirst({
      where: { 
        userId,
        date: { lte: targetDate }
      },
      orderBy: { date: "desc" }
    });

    return NextResponse.json({ todayLog: targetLog, dietPlan });
  } catch (error) {
    console.error("GET /api/diet error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, date, name, quantity, estimatedCalories, proteinG, carbsG, fatG, mealTime } = body;

    if (!userId || !name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const targetDate = date ? new Date(date) : new Date();
    targetDate.setUTCHours(0, 0, 0, 0);

    // Get or create log for targetDate
    const dailyLog = await prisma.dailyLog.upsert({
      where: { userId_date: { userId, date: targetDate } },
      update: {},
      create: { userId, date: targetDate }
    });

    // Add food entry
    const foodEntry = await prisma.foodEntry.create({
      data: {
        dailyLogId: dailyLog.id,
        name,
        quantity: quantity ? Number(quantity) : null,
        estimatedCalories: estimatedCalories ? Number(estimatedCalories) : null,
        proteinG: proteinG ? Number(proteinG) : null,
        carbsG: carbsG ? Number(carbsG) : null,
        fatG: fatG ? Number(fatG) : null,
        mealTime: mealTime || null,
      }
    });

    return NextResponse.json({ foodEntry });
  } catch (error) {
    console.error("POST /api/diet error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
