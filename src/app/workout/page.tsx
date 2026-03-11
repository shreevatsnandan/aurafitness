"use client";
import { Dumbbell, Loader2, Sparkles, Plus, Info, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { format, addDays, isSameDay, isFuture, isToday } from "date-fns";

export default function WorkoutPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [addingWorkout, setAddingWorkout] = useState(false);
  
  const [workoutPlan, setWorkoutPlan] = useState<any>(null);
  const [workouts, setWorkouts] = useState<any[]>([]);
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [newWorkout, setNewWorkout] = useState({ 
    activity: "", durationMinutes: "", caloriesBurned: "", distanceKm: "", details: "", timeOfDay: "" 
  });

  // Generate 15 days around today (-7 to +7)
  const dates = Array.from({ length: 15 }, (_, i) => addDays(new Date(), i - 7));

  const fetchData = async (date: Date) => {
    setLoading(true);
    const userId = localStorage.getItem("fitness_userId");
    if (!userId) {
      router.push("/login");
      return;
    }
    
    try {
      const dateString = date.toISOString();
      const res = await fetch(`/api/workout?userId=${userId}&date=${dateString}`);
      const data = await res.json();
      setWorkoutPlan(data.workoutPlan || null);
      setWorkouts(data.todayLog?.workouts || []);
    } catch (err) {
      console.error("Failed to load workout data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate, router]);

  // Center the selected date on load
  useEffect(() => {
    if (scrollRef.current) {
      const todayEl = scrollRef.current.querySelector('[data-today="true"]');
      if (todayEl) {
        todayEl.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    }
  }, []);

  const handleGeneratePlan = async () => {
    setGenerating(true);
    const userId = localStorage.getItem("fitness_userId");
    try {
      const res = await fetch("/api/workout/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, date: selectedDate.toISOString() }),
      });
      const data = await res.json();
      if (data.workoutPlan) {
        setWorkoutPlan(data.workoutPlan);
      }
    } catch (err) {
      console.error("Failed to generate plan", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleAddWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingWorkout(true);
    const userId = localStorage.getItem("fitness_userId");
    try {
      await fetch("/api/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          date: selectedDate.toISOString(),
          activity: newWorkout.activity,
          durationMinutes: newWorkout.durationMinutes,
          caloriesBurned: newWorkout.caloriesBurned,
          distanceKm: newWorkout.distanceKm,
          details: newWorkout.details,
          timeOfDay: newWorkout.timeOfDay,
        }),
      });
      setNewWorkout({ activity: "", durationMinutes: "", caloriesBurned: "", distanceKm: "", details: "", timeOfDay: "" });
      fetchData(selectedDate); // refresh list
    } catch (err) {
      console.error("Failed to save workout", err);
    } finally {
      setAddingWorkout(false);
    }
  };

  // Calculate totals
  const totalDuration = workouts.reduce((acc, w) => acc + (w.durationMinutes || 0), 0);
  const totalCalories = workouts.reduce((acc, w) => acc + (w.caloriesBurned || 0), 0);

  const isFutureDate = isFuture(selectedDate) && !isToday(selectedDate);

  return (
    <div className="flex flex-col max-w-2xl mx-auto min-h-[80vh] py-6 px-4 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-3">
             <Dumbbell className="w-8 h-8 text-rose-500" />
             Workouts
          </h2>
          <p className="text-zinc-500 text-sm mt-1">AI-powered tracking and personalized training.</p>
        </div>
      </div>

      {/* Scrollable Date Picker */}
      <div className="flex items-center mb-8 relative">
        <div 
          ref={scrollRef}
          className="flex overflow-x-auto items-center gap-2 pb-4 scrollbar-hide w-full px-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {dates.map((d, i) => {
            const selected = isSameDay(d, selectedDate);
            const today = isToday(d);
            return (
              <button
                key={i}
                data-today={today}
                onClick={() => setSelectedDate(d)}
                className={`flex flex-col items-center justify-center min-w-[64px] h-20 rounded-2xl transition-all flex-shrink-0 border snap-center ${
                  selected 
                    ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20 border-rose-500 scale-105" 
                    : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                }`}
              >
                <span className={`text-xs font-semibold uppercase ${selected ? 'text-rose-100' : ''}`}>
                  {today ? 'TODAY' : format(d, 'EEE')}
                </span>
                <span className={`text-2xl font-black mt-1 ${selected ? 'text-white' : 'text-zinc-900 dark:text-white'}`}>
                  {format(d, 'd')}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
        </div>
      ) : (
        <>
          {!workoutPlan ? (
            <Card className="border-rose-500/20 bg-rose-50/50 dark:bg-rose-950/20 shadow-xl shadow-rose-500/5 mb-8">
              <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                <Sparkles className="w-12 h-12 text-rose-500 mb-4" />
                <h3 className="text-xl font-bold mb-2">No active workout plan</h3>
                <p className="text-sm text-zinc-500 mb-6 max-w-xs">
                  Generate an AI workout plan tailored to your history, goals, and priority.
                </p>
                <Button onClick={handleGeneratePlan} disabled={generating} className="bg-rose-500 hover:bg-rose-600 text-white rounded-xl">
                  {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  Generate AI Plan
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-0 shadow-xl shadow-rose-500/5 dark:bg-zinc-900/50 mb-8 overflow-hidden">
              <div className="bg-rose-500/10 p-4 border-b border-rose-500/10 flex justify-between items-start">
                 <div>
                   <h3 className="font-bold flex items-center gap-2 text-rose-700 dark:text-rose-400">
                     <Activity className="w-4 h-4" /> AI Daily Recommendation
                   </h3>
                 </div>
                 <Button variant="ghost" size="sm" onClick={handleGeneratePlan} disabled={generating} className="text-rose-600 hover:bg-rose-500/20 rounded-lg">
                    {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Regenerate"}
                 </Button>
              </div>
              <CardContent className="p-6">
                 <div className="mb-4">
                    <h4 className="text-2xl font-black text-rose-600 dark:text-rose-500">{workoutPlan.activity}</h4>
                    <p className="text-zinc-500 mt-1 flex items-center gap-2 font-medium">
                       {workoutPlan.duration ? `${workoutPlan.duration} mins` : 'Rest Day'}
                    </p>
                 </div>
                 {workoutPlan.notes && (
                   <div className="bg-zinc-50 dark:bg-zinc-950 rounded-xl p-4 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed border border-zinc-100 dark:border-zinc-800 whitespace-pre-wrap">
                      <div className="flex gap-2 items-start">
                         <Info className="w-4 h-4 mt-0.5 text-zinc-400 shrink-0" />
                         <p>{workoutPlan.notes}</p>
                      </div>
                   </div>
                 )}
              </CardContent>
            </Card>
          )}

          {/* Stats row */}
          <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-zinc-100 dark:bg-zinc-900/50 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800">
                <p className="text-xs font-semibold text-zinc-500 uppercase">Duration</p>
                <p className="text-3xl font-black mt-1 text-zinc-900 dark:text-white">
                  {totalDuration}<span className="text-base text-zinc-400 font-medium ml-1">min</span>
                </p>
              </div>
              <div className="bg-zinc-100 dark:bg-zinc-900/50 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800">
                <p className="text-xs font-semibold text-zinc-500 uppercase">Calories Burned</p>
                <p className="text-3xl font-black mt-1 text-zinc-900 dark:text-white">
                  {totalCalories}<span className="text-base text-zinc-400 font-medium ml-1">kcal</span>
                </p>
              </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {!isFutureDate && (
              <Card className="border-0 shadow-lg dark:bg-zinc-900/50 h-fit">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Log Workout</CardTitle>
                  <CardDescription>Manually add an activity.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddWorkout} className="space-y-4">
                    <div className="space-y-1">
                      <Input required value={newWorkout.activity} onChange={e => setNewWorkout({...newWorkout, activity: e.target.value})} placeholder="e.g., Running, Squats" className="bg-white dark:bg-zinc-950"/>
                    </div>
                    <div className="space-y-1">
                      <Input type="time" value={newWorkout.timeOfDay} onChange={e => setNewWorkout({...newWorkout, timeOfDay: e.target.value})} className="bg-white dark:bg-zinc-950"/>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input type="number" required value={newWorkout.durationMinutes} onChange={e => setNewWorkout({...newWorkout, durationMinutes: e.target.value})} placeholder="Duration (min)" className="bg-white dark:bg-zinc-950"/>
                      <Input type="number" value={newWorkout.caloriesBurned} onChange={e => setNewWorkout({...newWorkout, caloriesBurned: e.target.value})} placeholder="Calories" className="bg-white dark:bg-zinc-950"/>
                      <Input type="number" step="0.1" value={newWorkout.distanceKm} onChange={e => setNewWorkout({...newWorkout, distanceKm: e.target.value})} placeholder="Distance (km)" className="bg-white dark:bg-zinc-950"/>
                    </div>
                    <div className="space-y-1">
                      <Input value={newWorkout.details} onChange={e => setNewWorkout({...newWorkout, details: e.target.value})} placeholder="Extra details (sets, reps, etc.)" className="bg-white dark:bg-zinc-950"/>
                    </div>
                    <Button type="submit" disabled={addingWorkout} className="w-full rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900">
                      {addingWorkout ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4 mr-2" /> Save Activity</>}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card className={`border-0 shadow-lg dark:bg-zinc-900/50 ${isFutureDate ? 'md:col-span-2' : ''}`}>
              <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <CardTitle className="text-lg">Activity History</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                 {workouts.length === 0 ? (
                   <div className="p-8 text-center text-sm text-zinc-500">
                     {isFutureDate ? "Cannot log workouts in the future." : "No workouts logged for this date."}
                   </div>
                 ) : (
                   <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                     {workouts.map((workout, i) => (
                       <li key={i} className="p-4 flex items-start justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                         <div>
                           <p className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                             {workout.activity}
                             {workout.timeOfDay && <span className="text-xs font-normal bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-500">{workout.timeOfDay}</span>}
                           </p>
                           <p className="text-xs text-zinc-500 mt-0.5">
                             {workout.durationMinutes ? `${workout.durationMinutes} mins` : ""} 
                             {workout.distanceKm ? ` • ${workout.distanceKm} km` : ""}
                           </p>
                           {workout.details && <p className="text-xs mt-1 text-zinc-400 italic">"{workout.details}"</p>}
                         </div>
                         <span className="font-mono font-bold text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-xs">
                           {workout.caloriesBurned ? `${workout.caloriesBurned} kcal` : "-"}
                         </span>
                       </li>
                     ))}
                   </ul>
                 )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
