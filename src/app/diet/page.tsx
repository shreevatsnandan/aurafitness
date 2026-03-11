"use client";
import { Apple, Loader2, Sparkles, Plus, Info, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { format, addDays, isSameDay, isFuture, isToday } from "date-fns";

export default function DietPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [addingFood, setAddingFood] = useState(false);
  
  const [dietPlan, setDietPlan] = useState<any>(null);
  const [foods, setFoods] = useState<any[]>([]);
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [newFood, setNewFood] = useState({ name: "", calories: "", protein: "", carbs: "", fat: "", mealTime: "" });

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
      const res = await fetch(`/api/diet?userId=${userId}&date=${dateString}`);
      const data = await res.json();
      setDietPlan(data.dietPlan || null);
      setFoods(data.todayLog?.foods || []);
    } catch (err) {
      console.error("Failed to load diet data", err);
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
      const res = await fetch("/api/diet/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, date: selectedDate.toISOString() }),
      });
      const data = await res.json();
      if (data.dietPlan) {
        setDietPlan(data.dietPlan);
      }
    } catch (err) {
      console.error("Failed to generate plan", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleAddFood = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingFood(true);
    const userId = localStorage.getItem("fitness_userId");
    try {
      await fetch("/api/diet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          date: selectedDate.toISOString(),
          name: newFood.name,
          estimatedCalories: newFood.calories,
          proteinG: newFood.protein,
          carbsG: newFood.carbs,
          fatG: newFood.fat,
          mealTime: newFood.mealTime,
        }),
      });
      setNewFood({ name: "", calories: "", protein: "", carbs: "", fat: "", mealTime: "" });
      fetchData(selectedDate); // refresh list
    } catch (err) {
      console.error("Failed to save food", err);
    } finally {
      setAddingFood(false);
    }
  };

  // Calculate totals
  const totalCal = foods.reduce((acc, f) => acc + (f.estimatedCalories || 0), 0);
  const totalProtein = foods.reduce((acc, f) => acc + (f.proteinG || 0), 0);

  const isFutureDate = isFuture(selectedDate) && !isToday(selectedDate);

  return (
    <div className="flex flex-col max-w-2xl mx-auto min-h-[80vh] py-6 px-4 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-3">
             <Apple className="w-8 h-8 text-emerald-500" />
             Diet & Macros
          </h2>
          <p className="text-zinc-500 text-sm mt-1">AI-powered meal planning and tracking.</p>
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
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 border-emerald-500 scale-105" 
                    : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                }`}
              >
                <span className={`text-xs font-semibold uppercase ${selected ? 'text-emerald-100' : ''}`}>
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
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
        </div>
      ) : (
        <>
          {!dietPlan ? (
            <Card className="border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20 shadow-xl shadow-emerald-500/5 mb-8">
              <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                <Sparkles className="w-12 h-12 text-emerald-500 mb-4" />
                <h3 className="text-xl font-bold mb-2">No active diet plan</h3>
                <p className="text-sm text-zinc-500 mb-6 max-w-xs">
                  Generate a personalized AI diet plan for this date based on your priorities and history.
                </p>
                <Button onClick={handleGeneratePlan} disabled={generating} className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl">
                  {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  Generate AI Plan
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-0 shadow-xl shadow-emerald-500/5 dark:bg-zinc-900/50 mb-8 overflow-hidden">
              <div className="bg-emerald-500/10 p-4 border-b border-emerald-500/10 flex justify-between items-start">
                 <div>
                   <h3 className="font-bold flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                     <Sparkles className="w-4 h-4" /> AI Daily Suggestion
                   </h3>
                   {dietPlan.notes && (
                     <div className="text-sm text-emerald-700 dark:text-emerald-300 mt-2 p-3 bg-emerald-500/10 rounded-xl leading-relaxed whitespace-pre-wrap">
                        {dietPlan.notes}
                     </div>
                   )}
                 </div>
                 <Button variant="ghost" size="sm" onClick={handleGeneratePlan} disabled={generating} className="text-emerald-600 hover:bg-emerald-500/20 rounded-lg shrink-0 ml-4">
                    {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Regenerate"}
                 </Button>
              </div>
              <CardContent className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                 <div className="bg-zinc-50 dark:bg-zinc-950 rounded-xl p-4 text-center">
                   <p className="text-xs font-semibold text-zinc-500 uppercase">Calories</p>
                   <p className="text-2xl font-black mt-1">
                     <span className={totalCal > dietPlan.calories ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"}>{totalCal}</span>
                     <span className="text-sm text-zinc-400"> / {dietPlan.calories}</span>
                   </p>
                 </div>
                 <div className="bg-zinc-50 dark:bg-zinc-950 rounded-xl p-4 text-center">
                   <p className="text-xs font-semibold text-zinc-500 uppercase">Protein (g)</p>
                   <p className="text-2xl font-black mt-1">
                     <span className="text-blue-500">{totalProtein}</span>
                     <span className="text-sm text-zinc-400"> / {dietPlan.proteinG}</span>
                   </p>
                 </div>
                 <div className="bg-zinc-50 dark:bg-zinc-950 rounded-xl p-4 text-center">
                   <p className="text-xs font-semibold text-zinc-500 uppercase">Carbs (g)</p>
                   <p className="text-2xl font-black mt-1">{dietPlan.carbsG}</p>
                 </div>
                 <div className="bg-zinc-50 dark:bg-zinc-950 rounded-xl p-4 text-center">
                   <p className="text-xs font-semibold text-zinc-500 uppercase">Fat (g)</p>
                   <p className="text-2xl font-black mt-1">{dietPlan.fatG}</p>
                 </div>
              </CardContent>
            </Card>
          )}

          <div className="grid md:grid-cols-2 gap-6">
            {!isFutureDate && (
              <Card className="border-0 shadow-lg dark:bg-zinc-900/50 h-fit">
                <CardHeader className="pb-4">
                  <CardTitle className="text-lg">Log Food</CardTitle>
                  <CardDescription>Manually add what you ate.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddFood} className="space-y-4">
                    <div className="space-y-1">
                      <Input required value={newFood.name} onChange={e => setNewFood({...newFood, name: e.target.value})} placeholder="e.g., 2 slices pizza" className="bg-white dark:bg-zinc-950"/>
                    </div>
                    <div className="space-y-1">
                      <Input type="time" value={newFood.mealTime} onChange={e => setNewFood({...newFood, mealTime: e.target.value})} className="bg-white dark:bg-zinc-950"/>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Input type="number" required value={newFood.calories} onChange={e => setNewFood({...newFood, calories: e.target.value})} placeholder="Calories" className="bg-white dark:bg-zinc-950"/>
                      <Input type="number" value={newFood.protein} onChange={e => setNewFood({...newFood, protein: e.target.value})} placeholder="Protein (g)" className="bg-white dark:bg-zinc-950"/>
                      <Input type="number" value={newFood.carbs} onChange={e => setNewFood({...newFood, carbs: e.target.value})} placeholder="Carbs (g)" className="bg-white dark:bg-zinc-950"/>
                      <Input type="number" value={newFood.fat} onChange={e => setNewFood({...newFood, fat: e.target.value})} placeholder="Fat (g)" className="bg-white dark:bg-zinc-950"/>
                    </div>
                    <Button type="submit" disabled={addingFood} className="w-full rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900">
                      {addingFood ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4 mr-2" /> Add Entry</>}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}

            <Card className={`border-0 shadow-lg dark:bg-zinc-900/50 ${isFutureDate ? 'md:col-span-2' : ''}`}>
              <CardHeader className="pb-4 border-b border-zinc-100 dark:border-zinc-800">
                <CardTitle className="text-lg">Meals Consumed</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                 {foods.length === 0 ? (
                   <div className="p-8 text-center text-sm text-zinc-500">
                     {isFutureDate ? "Cannot log food in the future." : "No food logged for this date."}
                   </div>
                 ) : (
                   <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                     {foods.map((food, i) => (
                       <li key={i} className="p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                         <div>
                           <p className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                             {food.name}
                             {food.mealTime && <span className="text-xs font-normal bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 rounded text-zinc-500">{food.mealTime}</span>}
                           </p>
                           <p className="text-xs text-zinc-500 mt-1">
                             {food.proteinG ? `${food.proteinG}g P` : ""} 
                             {food.carbsG ? ` • ${food.carbsG}g C` : ""} 
                             {food.fatG ? ` • ${food.fatG}g F` : ""}
                           </p>
                         </div>
                         <span className="font-mono font-bold text-zinc-700 dark:text-zinc-300">
                           {food.estimatedCalories} kcal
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
