"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FlameIcon, Activity, ArrowRight } from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const handleStart = () => {
    router.push("/login");
  };

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 items-center justify-center p-4">
      <Card className="max-w-md w-full border-0 shadow-2xl shadow-zinc-200 dark:shadow-black">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto bg-zinc-900 dark:bg-zinc-100 p-3 rounded-2xl w-fit mb-4 text-white dark:text-zinc-900 shadow-lg">
            <FlameIcon className="w-8 h-8" />
          </div>
          <CardTitle className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">AuraFitness</CardTitle>
          <CardDescription className="text-base text-zinc-600 dark:text-zinc-400 mt-2">
            Your personal AI fitness coach. Log workouts and diet with absolute ease using natural language.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-100 dark:bg-zinc-900/50">
              <Activity className="w-5 h-5 text-indigo-500" />
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                "Ran 5km in 25 mins and had 2 eggs for breakfast"
              </p>
            </div>
            
            <Button 
              size="lg" 
              className="w-full h-14 text-base font-semibold group rounded-xl"
              onClick={handleStart}
            >
              Get Started
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Background decoration */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-rose-500/10 blur-[120px] rounded-full pointer-events-none" />
    </div>
  );
}
