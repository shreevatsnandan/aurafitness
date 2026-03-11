import { NextResponse } from "next/server";
import { parseLogWithGemini } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { text, userId } = body;

    if (!text || !userId) {
      return NextResponse.json({ error: "Missing text or userId" }, { status: 400 });
    }

    // 1. Process with Gemini
    const structuredData = await parseLogWithGemini(text);

    // 2. Map unstructured date to a standardized localized start of day
    // For simplicity, we just use the current UTC date as midnight.
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    // Ensure DailyLog exists or create it
    const dailyLog = await prisma.dailyLog.upsert({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
      update: {},
      create: {
        userId,
        date: today,
      },
    });

    // 3. Insert Workouts
    if (structuredData.workouts && structuredData.workouts.length > 0) {
      for (const workout of structuredData.workouts) {
        await prisma.workout.create({
          data: {
            dailyLogId: dailyLog.id,
            activity: workout.activity || "Unknown",
            distanceKm: workout.distanceKm,
            durationMinutes: workout.durationMinutes,
            timeOfDay: workout.timeOfDay,
            details: workout.details,
          },
        });
      }
    }

    // 4. Insert Foods
    if (structuredData.food && structuredData.food.length > 0) {
      for (const food of structuredData.food) {
        await prisma.foodEntry.create({
          data: {
            dailyLogId: dailyLog.id,
            name: food.name || "Unknown",
            quantity: food.quantity,
            estimatedCalories: food.estimatedCalories,
            proteinG: food.proteinG,
            carbsG: food.carbsG,
            fatG: food.fatG,
            ingredients: food.ingredients ? JSON.stringify(food.ingredients) : null,
          },
        });
      }
    }

    // 5. Insert Weight
    if (structuredData.weightEntry) {
      // Find user to see previous weight
      const user = await prisma.user.findUnique({ where: { id: userId } });
      
      await prisma.bodyWeight.create({
        data: {
          userId,
          weightKg: structuredData.weightEntry,
        },
      });
      
      // Update User's base weight if needed
      await prisma.user.update({
        where: { id: userId },
        data: { weight: structuredData.weightEntry }
      });
    }

    // Optional: Recalculate AI Workout / Diet plans here based on failures or new inputs...
    // But for MVP, returning success is sufficient.

    return NextResponse.json({ success: true, parsed: structuredData });
  } catch (error: any) {
    console.error("API /log error:", error);
    return NextResponse.json({ error: error.message || "Failed to process log" }, { status: 500 });
  }
}
