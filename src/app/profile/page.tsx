"use client";
import { User, LogOut, Loader2, Save, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    age: "",
    height: "",
    weight: "",
    gender: "",
    goal: "maintenance",
    activityLevel: "moderate",
    workoutDays: "3",
    dietPriority: "",
    workoutPriority: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      const userId = localStorage.getItem("fitness_userId");
      if (!userId) {
        router.push("/login");
        return;
      }
      try {
        const res = await fetch(`/api/profile?userId=${userId}`);
        const data = await res.json();
        if (data.user) {
          setProfile({
            name: data.user.name || "",
            age: data.user.age?.toString() || "",
            height: data.user.height?.toString() || "",
            weight: data.user.weight?.toString() || "",
            gender: data.user.gender || "",
            goal: data.user.goal || "maintenance",
            activityLevel: data.user.activityLevel || "moderate",
            workoutDays: data.user.workoutDays?.toString() || "3",
            dietPriority: data.user.dietPriority || "",
            workoutPriority: data.user.workoutPriority || "",
          });
        }
      } catch (err) {
        console.error("Failed to load profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("fitness_userId");
    router.push("/");
  };

  const handleSave = async () => {
    setSaving(true);
    const userId = localStorage.getItem("fitness_userId");
    try {
      await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...profile }),
      });
    } catch (err) {
      console.error("Failed to save profile", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
      </div>
    );
  }

  return (
    <div className="flex flex-col max-w-2xl mx-auto min-h-[80vh] py-6 px-4 animate-in fade-in duration-500 pb-24">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-3">
             <UserCircle className="w-8 h-8 text-blue-500" />
             My Profile
          </h2>
          <p className="text-zinc-500 text-sm mt-1">Manage personal details, metrics, and goals.</p>
        </div>
        <Button variant="outline" className="rounded-xl shadow-sm hidden md:flex" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-2" /> Logout
        </Button>
      </div>

      <div className="grid gap-6">
        <Card className="border-0 shadow-xl shadow-blue-500/5 dark:bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="text-lg">Personal Details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Name</label>
              <Input 
                value={profile.name} 
                onChange={(e) => setProfile({...profile, name: e.target.value})} 
                placeholder="John Doe" 
                className="bg-white dark:bg-zinc-950"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Gender</label>
               <select 
                value={profile.gender}
                onChange={(e) => setProfile({...profile, gender: e.target.value})}
                className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:ring-offset-zinc-950 dark:focus-visible:ring-zinc-300"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl shadow-blue-500/5 dark:bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="text-lg">Body Metrics</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Age</label>
              <Input type="number" value={profile.age} onChange={(e) => setProfile({...profile, age: e.target.value})} placeholder="yrs" className="bg-white dark:bg-zinc-950"/>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Height (cm)</label>
              <Input type="number" value={profile.height} onChange={(e) => setProfile({...profile, height: e.target.value})} placeholder="175" className="bg-white dark:bg-zinc-950"/>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Current Weight (kg)</label>
              <Input type="number" value={profile.weight} onChange={(e) => setProfile({...profile, weight: e.target.value})} placeholder="70" className="bg-white dark:bg-zinc-950"/>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl shadow-emerald-500/5 dark:bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="text-lg">Fitness Goals</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Primary Goal</label>
               <select 
                value={profile.goal}
                onChange={(e) => setProfile({...profile, goal: e.target.value})}
                className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:ring-offset-zinc-950 dark:focus-visible:ring-zinc-300"
              >
                <option value="weight_loss">Weight Loss</option>
                <option value="maintenance">Maintenance</option>
                <option value="muscle_gain">Muscle Gain</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Activity Level</label>
               <select 
                value={profile.activityLevel}
                onChange={(e) => setProfile({...profile, activityLevel: e.target.value})}
                className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:ring-offset-zinc-950 dark:focus-visible:ring-zinc-300"
              >
                <option value="sedentary">Sedentary</option>
                <option value="light">Light Activity</option>
                <option value="moderate">Moderate Activity</option>
                <option value="active">Active</option>
                <option value="very_active">Very Active</option>
              </select>
            </div>
             <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-medium text-zinc-500">Preferred Workout Days/Week</label>
               <select 
                value={profile.workoutDays}
                onChange={(e) => setProfile({...profile, workoutDays: e.target.value})}
                className="flex h-10 w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:ring-offset-zinc-950 dark:focus-visible:ring-zinc-300"
              >
                <option value="1">1 Day</option>
                <option value="2">2 Days</option>
                <option value="3">3 Days</option>
                <option value="4">4 Days</option>
                <option value="5">5 Days</option>
                <option value="6">6 Days</option>
                <option value="7">7 Days (Everyday)</option>
              </select>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-xl shadow-purple-500/5 dark:bg-zinc-900/50">
          <CardHeader>
            <CardTitle className="text-lg">AI Preferences & Priorities</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4">
             <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Diet Priority</label>
              <Input 
                value={profile.dietPriority} 
                onChange={(e) => setProfile({...profile, dietPriority: e.target.value})} 
                placeholder='e.g., "Home cooked Indian food"' 
                className="bg-white dark:bg-zinc-950"
              />
              <p className="text-xs text-zinc-400">AI will keep this in mind when recommending meals.</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-500">Workout Priority</label>
              <Input 
                value={profile.workoutPriority} 
                onChange={(e) => setProfile({...profile, workoutPriority: e.target.value})} 
                placeholder='e.g., "I am going outdoor on jogging track"' 
                className="bg-white dark:bg-zinc-950"
              />
              <p className="text-xs text-zinc-400">AI will adapt exercises (e.g., Gym, Home, Outdoors) based on this.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 flex gap-4">
        <Button 
          className="flex-1 h-12 rounded-xl text-base bg-blue-600 hover:bg-blue-700 text-white" 
          onClick={handleSave} 
          disabled={saving}
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : (
            <>
               <Save className="w-5 h-5 mr-2" />
               Save Changes
            </>
          )}
        </Button>
      </div>

      <Button variant="outline" className="mt-6 rounded-xl shadow-sm md:hidden w-full text-red-500 hover:text-red-600 border-red-200" onClick={handleLogout}>
        <LogOut className="w-4 h-4 mr-2" /> Logout
      </Button>

    </div>
  );
}
