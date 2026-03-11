"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Activity,
  Apple,
  Dumbbell,
  Flame,
  Send,
  Sparkles,
  TrendingDown,
  Scale,
  LogOut,
  Calendar,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { format } from "date-fns";

export default function DashboardPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [promptText, setPromptText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statsData, setStatsData] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    const id = localStorage.getItem("fitness_userId");
    if (!id) {
      router.push("/");
    } else {
      setUserId(id);
      fetchStats(id);
    }

    const handleEntryLogged = () => {
      if (id) fetchStats(id);
    };
    window.addEventListener('entry-logged', handleEntryLogged);
    return () => window.removeEventListener('entry-logged', handleEntryLogged);
  }, [router]);

  const fetchStats = async (id: string) => {
    setLoadingStats(true);
    try {
      const res = await fetch(`/api/stats?userId=${id}`);
      if (!res.ok) {
        if (res.status === 404) {
          localStorage.removeItem("fitness_userId");
          router.push("/");
          return;
        }
        throw new Error("Failed to fetch stats");
      }
      const data = await res.json();
      setStatsData(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStats(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim() || !userId || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: promptText, userId }),
      });
      if (res.ok) {
        setPromptText("");
        await fetchStats(userId); // refresh
      } else {
        alert("Failed to parse log.");
      }
    } catch (e) {
        console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("fitness_userId");
    router.push("/");
  };

  if (!userId || loadingStats) {
    return (
      <div className="flex bg-zinc-950 items-center justify-center min-h-screen text-white">
        <Sparkles className="w-8 h-8 animate-pulse text-indigo-500" />
      </div>
    );
  }

  // Prep data for charts
  const weightData = statsData?.bodyWeights?.map((bw: any) => ({
    date: format(new Date(bw.date), "MMM dd"),
    weight: bw.weightKg,
  })) || [];

  const thisWeekLogs = statsData?.recentLogs?.map((log: any) => ({
    date: format(new Date(log.date), "MMM d"),
    calories: log.foods.reduce((acc: number, f: any) => acc + (f.estimatedCalories || 0), 0),
    burned: log.workouts.reduce((acc: number, w: any) => acc + (w.caloriesBurned || 300), 0), // Defaulting just for visual
  })) || [];

  return (
    <div className="min-h-screen p-4 pb-28 md:p-8 md:pb-8 max-w-7xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Header */}
      <header className="flex flex-col md:flex-row gap-4 md:items-center justify-between pb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
            <Flame className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Welcome, {statsData?.user?.name || "User"} 👋</h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">
              Every step counts. Let's record today!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <Button variant="outline" className="rounded-full shadow-sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main interactive area */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* AI Input Card */}
          <Card className="hidden md:block border border-indigo-500/20 dark:border-indigo-500/20 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-950/20 dark:to-purple-950/20 shadow-xl shadow-indigo-500/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 opacity-10 mix-blend-overlay">
                <Sparkles className="w-32 h-32" />
            </div>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                AI Logger
              </CardTitle>
              <CardDescription>
                Just describe what you did or ate. We'll handle the rest.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <Textarea
                  value={promptText}
                  onChange={(e) => setPromptText(e.target.value)}
                  placeholder="e.g., 'Ran 3km in 20min. Ate a 3 egg omelet with cheese. Weighed 75kg today.'"
                  className="resize-none h-24 bg-white/60 dark:bg-zinc-950/60 backdrop-blur-sm border-zinc-300 dark:border-zinc-800 focus-visible:ring-indigo-500 rounded-xl"
                  disabled={isSubmitting}
                />
                <Button 
                  type="submit" 
                  disabled={isSubmitting || !promptText.trim()} 
                  className="self-end bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-500/25 px-6"
                >
                  {isSubmitting ? (
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 animate-spin" /> Processing...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4" /> Log Entry
                    </div>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-zinc-100 dark:bg-zinc-900 shadow-none border-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-emerald-500" />
                  Weight Trend
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[200px]">
                {weightData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={weightData}>
                      <defs>
                        <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#525252" opacity={0.2} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} dy={10} />
                      <Tooltip contentStyle={{ borderRadius: '12px', borderColor: 'transparent', backgroundColor: 'rgba(23, 23, 23, 0.9)' }} itemStyle={{ color: '#fff' }} />
                      <Area type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorWeight)" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-zinc-500">No weight entries yet</div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-zinc-100 dark:bg-zinc-900 shadow-none border-0">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="w-4 h-4 text-rose-500" />
                  Weekly Activity
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[200px]">
                {thisWeekLogs.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={thisWeekLogs}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#525252" opacity={0.2} />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} dy={10} />
                      <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', borderColor: 'transparent', backgroundColor: 'rgba(23, 23, 23, 0.9)' }} />
                      <Bar dataKey="burned" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={12} name="Calories Burned" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-sm text-zinc-500">No workout logs yet</div>
                )}
              </CardContent>
            </Card>
          </div>

        </div>

        {/* Right Sidebar Stats */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2 mt-2 lg:mt-0">
            <Calendar className="w-5 h-5 text-blue-500" />
            Today's Snapshot
          </h3>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
            
            <Card className="border-0 shadow-sm bg-blue-50 dark:bg-blue-950/20 overflow-hidden relative">
              <div className="absolute right-[-10px] top-[-10px] opacity-10">
                <Apple className="w-24 h-24 text-blue-600" />
              </div>
              <CardContent className="p-5 flex flex-col gap-1 justify-center relative z-10">
                <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Calories Eaten</span>
                <span className="text-3xl font-bold tracking-tight text-blue-900 dark:text-blue-100">
                  {statsData?.macros?.calories || 0}
                  <span className="text-sm font-normal text-blue-600/60 dark:text-blue-400/60 ml-1">kcal</span>
                </span>
                
                <div className="flex gap-2 text-xs font-semibold text-blue-800 dark:text-blue-300 mt-2">
                  <div className="bg-blue-200 dark:bg-blue-900/40 px-2 py-1 rounded-md">P: {statsData?.macros?.protein || 0}g</div>
                  <div className="bg-blue-200 dark:bg-blue-900/40 px-2 py-1 rounded-md">C: {statsData?.macros?.carbs || 0}g</div>
                  <div className="bg-blue-200 dark:bg-blue-900/40 px-2 py-1 rounded-md">F: {statsData?.macros?.fat || 0}g</div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-rose-50 dark:bg-rose-950/20 overflow-hidden relative">
               <div className="absolute right-[-10px] top-[-10px] opacity-10">
                <Dumbbell className="w-24 h-24 text-rose-600" />
              </div>
              <CardContent className="p-5 flex flex-col gap-1 justify-center relative z-10">
                <span className="text-sm font-medium text-rose-600 dark:text-rose-400">Recorded Workouts</span>
                <span className="text-3xl font-bold tracking-tight text-rose-900 dark:text-rose-100">
                  {statsData?.todayLog?.workouts?.length || 0}
                  <span className="text-sm font-normal text-rose-600/60 dark:text-rose-400/60 ml-1">sessions</span>
                </span>
                {statsData?.todayLog?.workouts?.map((w:any, i:number) => (
                  <div key={i} className="text-xs font-medium text-rose-800 dark:text-rose-300 mt-1 truncate">
                    • {w.activity} {w.durationMinutes ? `(${w.durationMinutes}m)` : ''}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="col-span-2 lg:col-span-1 border-0 shadow-sm bg-emerald-50 dark:bg-emerald-950/20 overflow-hidden relative">
              <div className="absolute right-[-5px] top-[-10px] opacity-10">
                <Scale className="w-24 h-24 text-emerald-600" />
              </div>
              <CardContent className="p-5 flex flex-col gap-1 justify-center relative z-10">
                <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Current Weight</span>
                <span className="text-3xl font-bold tracking-tight text-emerald-900 dark:text-emerald-100">
                  {statsData?.user?.weight || "--"}
                  <span className="text-sm font-normal text-emerald-600/60 dark:text-emerald-400/60 ml-1">kg</span>
                </span>
              </CardContent>
            </Card>

          </div>

        </div>

      </div>
    </div>
  );
}
