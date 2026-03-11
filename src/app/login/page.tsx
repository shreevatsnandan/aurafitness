"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FlameIcon, Asterisk } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    age: "",
    height: "",
    weight: "",
    gender: "Not Specified",
    goal: "maintenance",
    activityLevel: "sedentary",
    workoutDays: "3"
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload: any = {
        action: isRegistering ? "register" : "login",
        email: formData.email,
        password: formData.password,
      };

      if (isRegistering) {
        payload.name = formData.name;
        payload.age = formData.age;
        payload.height = formData.height;
        payload.weight = formData.weight;
        payload.gender = formData.gender;
        payload.goal = formData.goal;
        payload.activityLevel = formData.activityLevel;
        payload.workoutDays = formData.workoutDays;
      }

      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      if (data.userId) {
        localStorage.setItem("fitness_userId", data.userId);
        router.push("/dashboard");
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 items-center justify-center p-4">
      <Card className="max-w-md w-full border-0 shadow-2xl shadow-zinc-200 dark:shadow-black animate-in fade-in zoom-in-95 duration-500 relative z-10">
        <form onSubmit={handleSubmit}>
          <CardHeader className="text-center pb-2">
            <div className="mx-auto bg-zinc-900 dark:bg-zinc-100 p-3 rounded-2xl w-fit mb-4 text-white dark:text-zinc-900 shadow-lg">
              <FlameIcon className="w-8 h-8" />
            </div>
            <CardTitle className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
              {isRegistering ? "Create Profile" : "Welcome Back"}
            </CardTitle>
            <CardDescription className="text-base text-zinc-600 dark:text-zinc-400 mt-2">
              {isRegistering ? "Let's personalize your fitness plan." : "Log in with your password to view your progress."}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-6 flex flex-col gap-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm p-3 rounded-lg border border-red-200 dark:border-red-800 text-center">
                {error}
              </div>
            )}
            
            <div className="space-y-1">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Email Address</label>
              <Input 
                name="email"
                type="email"
                placeholder="you@example.com" 
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
                required
                className="h-12 bg-white dark:bg-zinc-900/50"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Password</label>
              <Input 
                name="password"
                type="password"
                placeholder="••••••••" 
                value={formData.password}
                onChange={handleChange}
                disabled={loading}
                required
                className="h-12 bg-white dark:bg-zinc-900/50"
              />
            </div>

            {isRegistering && (
              <>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Full Name</label>
                  <Input 
                    name="name"
                    placeholder="John Doe" 
                    value={formData.name}
                    onChange={handleChange}
                    disabled={loading}
                    required
                    className="h-12 bg-white dark:bg-zinc-900/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Age</label>
                    <Input 
                      name="age" type="number" placeholder="25" 
                      value={formData.age} onChange={handleChange} disabled={loading}
                      required className="h-12 bg-white dark:bg-zinc-900/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Gender</label>
                    <select 
                      name="gender" value={formData.gender} onChange={handleChange} disabled={loading}
                      className="flex h-12 w-full items-center justify-between rounded-md border border-input bg-white dark:bg-zinc-900/50 px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Not Specified">Not Specified</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Height (cm)</label>
                    <Input 
                      name="height" type="number" placeholder="175" 
                      value={formData.height} onChange={handleChange} disabled={loading}
                      required className="h-12 bg-white dark:bg-zinc-900/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Weight (kg)</label>
                    <Input 
                      name="weight" type="number" step="0.1" placeholder="70" 
                      value={formData.weight} onChange={handleChange} disabled={loading}
                      required className="h-12 bg-white dark:bg-zinc-900/50"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Primary Goal</label>
                  <select 
                    name="goal" value={formData.goal} onChange={handleChange} disabled={loading}
                    className="flex h-12 w-full items-center justify-between rounded-md border border-input bg-white dark:bg-zinc-900/50 px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="weight_loss">Weight Loss</option>
                    <option value="muscle_gain">Muscle Gain</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                </div>

                 <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Activity Level</label>
                    <select 
                      name="activityLevel" value={formData.activityLevel} onChange={handleChange} disabled={loading}
                      className="flex h-12 w-full items-center justify-between rounded-md border border-input bg-white dark:bg-zinc-900/50 px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <option value="sedentary">Sedentary</option>
                      <option value="light">Lightly Active</option>
                      <option value="moderate">Moderately Active</option>
                      <option value="very">Very Active</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Workout Days</label>
                    <Input 
                      name="workoutDays" type="number" min="0" max="7" placeholder="3" 
                      value={formData.workoutDays} onChange={handleChange} disabled={loading}
                      required className="h-12 bg-white dark:bg-zinc-900/50"
                    />
                  </div>
                </div>
              </>
            )}
            
          </CardContent>

          <CardFooter className="flex flex-col gap-4 pt-4 pb-8 px-6">
            <Button 
              type="submit"
              size="lg" 
              className="w-full h-12 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-500/25"
              disabled={loading || !formData.email || !formData.password || (isRegistering && !formData.name)}
            >
              {loading ? (
                <Asterisk className="w-5 h-5 animate-spin" />
              ) : isRegistering ? "Sign Up & Start" : "Secure Log In"}
            </Button>
            
            <button 
              type="button"
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError("");
              }}
              className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
            >
              {isRegistering ? "Already have an account? Log in." : "Don't have an account? Sign up."}
            </button>
          </CardFooter>
        </form>
      </Card>

      {/* Decorative blurred blobs */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-rose-500/10 blur-[120px] rounded-full pointer-events-none" />
    </div>
  );
}
