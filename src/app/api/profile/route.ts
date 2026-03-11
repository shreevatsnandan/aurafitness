import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

  export async function PUT(req: Request) {
    try {
      const body = await req.json();
      const { userId, name, age, height, weight, gender, goal, activityLevel, workoutDays, dietPriority, workoutPriority } = body;
  
      if (!userId) {
        return NextResponse.json({ error: "Missing userId" }, { status: 400 });
      }
  
      const existingUser = await prisma.user.findUnique({ where: { id: userId } });
      
      if (!existingUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
  
      if (weight !== undefined && existingUser.weight !== weight) {
        await prisma.bodyWeight.create({
          data: {
            userId,
            weightKg: Number(weight)
          }
        });
      }
  
      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          name: name !== undefined ? name : existingUser.name,
          age: age !== undefined ? Number(age) : existingUser.age,
          height: height !== undefined ? Number(height) : existingUser.height,
          weight: weight !== undefined ? Number(weight) : existingUser.weight,
          gender: gender !== undefined ? gender : existingUser.gender,
          goal: goal !== undefined ? goal : existingUser.goal,
          activityLevel: activityLevel !== undefined ? activityLevel : existingUser.activityLevel,
          workoutDays: workoutDays !== undefined ? Number(workoutDays) : existingUser.workoutDays,
          dietPriority: dietPriority !== undefined ? dietPriority : existingUser.dietPriority,
          workoutPriority: workoutPriority !== undefined ? workoutPriority : existingUser.workoutPriority,
        }
      });
  
      return NextResponse.json({ user: updatedUser });
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
