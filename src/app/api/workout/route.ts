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

    // Get target date's log with workouts
    const targetLog = await prisma.dailyLog.findUnique({
      where: { userId_date: { userId, date: targetDate } },
      include: { workouts: true }
    });

    // Get active WorkoutPlan for this date
    const workoutPlan = await prisma.workoutPlan.findFirst({
      where: { 
        userId,
        date: { lte: targetDate }
      },
      orderBy: { date: "desc" }
    });

    return NextResponse.json({ todayLog: targetLog, workoutPlan });
  } catch (error) {
    console.error("GET /api/workout error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, date, activity, distanceKm, durationMinutes, timeOfDay, caloriesBurned, details } = body;

    if (!userId || !activity) {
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

    // Add workout entry
    const workout = await prisma.workout.create({
      data: {
        dailyLogId: dailyLog.id,
        activity,
        distanceKm: distanceKm ? Number(distanceKm) : null,
        durationMinutes: durationMinutes ? Number(durationMinutes) : null,
        timeOfDay: timeOfDay || null,
        caloriesBurned: caloriesBurned ? Number(caloriesBurned) : null,
        details: details || null,
      }
    });

    return NextResponse.json({ workout });
  } catch (error) {
    console.error("POST /api/workout error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
