import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get today's log
    const todayLog = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId, date: today } },
      include: { workouts: true, foods: true }
    });

    // Get body weights
    const bodyWeights = await prisma.bodyWeight.findMany({
      where: { userId },
      orderBy: { date: "asc" }
    });

    // Get past 7 days of logs to show bar charts
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentLogs = await prisma.dailyLog.findMany({
      where: {
        userId,
        date: { gte: sevenDaysAgo }
      },
      include: {
        workouts: true,
        foods: true
      },
      orderBy: { date: "asc" }
    });

    // Compute derived macros
    const macros = { protein: 0, carbs: 0, fat: 0, calories: 0 };
    if (todayLog?.foods) {
      for (const food of todayLog.foods) {
        macros.protein += food.proteinG || 0;
        macros.carbs += food.carbsG || 0;
        macros.fat += food.fatG || 0;
        macros.calories += food.estimatedCalories || 0;
      }
    }

    // Workout stats
    let weeklyWorkoutsCount = 0;
    let totalCaloriesBurned = 0;
    for (const log of recentLogs) {
      weeklyWorkoutsCount += log.workouts.length;
      for (const w of log.workouts) {
         if (w.caloriesBurned) totalCaloriesBurned += w.caloriesBurned;
      }
    }

    return NextResponse.json({
      user,
      todayLog,
      bodyWeights,
      recentLogs,
      macros,
      stats: {
        weeklyWorkoutsCount,
        totalCaloriesBurned
      }
    });
  } catch (error: any) {
    console.error("API /stats error:", error);
    return NextResponse.json({ error: "Failed fetching stats" }, { status: 500 });
  }
}
