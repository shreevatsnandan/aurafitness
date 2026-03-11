import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { 
      action, email, password, name, 
      age, height, weight, gender, goal, activityLevel, workoutDays 
    } = body;

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }
    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 });
    }

    if (action === "register") {
      if (!name) {
        return NextResponse.json({ error: "Name is required to register" }, { status: 400 });
      }

      // Check if user exists
      let user = await prisma.user.findUnique({ where: { email } });
      if (user) {
        return NextResponse.json({ error: "Account with this email already exists" }, { status: 400 });
      }
      
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create new user
      user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          age: age ? parseInt(age) : null,
          height: height ? parseFloat(height) : null,
          weight: weight ? parseFloat(weight) : null,
          gender: gender || "Not Specified",
          goal: goal || "maintenance",
          activityLevel: activityLevel || "sedentary",
          workoutDays: workoutDays ? parseInt(workoutDays) : null,
        },
      });

      return NextResponse.json({ userId: user.id });
    } 
    else if (action === "login") {
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        return NextResponse.json({ error: "Account not found. Please sign up." }, { status: 404 });
      }
      
      if (!user.password) {
        return NextResponse.json({ error: "Invalid account configuration. No password found." }, { status: 400 });
      }
      
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
         return NextResponse.json({ error: "Invalid password" }, { status: 401 });
      }
      
      return NextResponse.json({ userId: user.id });
    } 
    else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

  } catch (error: any) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
