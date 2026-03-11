"use client";

import { Home, Apple, Plus, Dumbbell, User, Sparkles, Send } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Textarea } from "./ui/textarea";

export function BottomNav() {
  const pathname = usePathname();
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [promptText, setPromptText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    setUserId(localStorage.getItem("fitness_userId"));
  }, []);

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
        setIsPromptOpen(false);
        // Trigger a global event to let dashboard (and other pages) re-fetch data 
        window.dispatchEvent(new Event('entry-logged'));
      } else {
        alert("Failed to parse log.");
      }
    } catch (e) {
        console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 h-[84px] pb-safe-bottom bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-around px-2 md:hidden z-40 transform translate-z-0">
        
        <Link href="/dashboard" className={`flex flex-col items-center p-2 mt-1 transition-colors ${pathname === '/dashboard' ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
          <Home className={`w-6 h-6 mb-1 ${pathname === '/dashboard' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-medium tracking-wide">Home</span>
        </Link>
        <Link href="/diet" className={`flex flex-col items-center p-2 mt-1 transition-colors ${pathname === '/diet' ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
          <Apple className={`w-6 h-6 mb-1 ${pathname === '/diet' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-medium tracking-wide">Diet</span>
        </Link>

        {/* Center Floating Action Button component */}
        <div className="relative -top-6 flex justify-center w-16">
          <button 
            onClick={() => setIsPromptOpen(true)}
            className="absolute rounded-full w-14 h-14 bg-gradient-to-tr from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white shadow-xl shadow-indigo-500/40 flex items-center justify-center transform active:scale-90 transition-all duration-200 border-[4px] border-white dark:border-zinc-950"
            aria-label="Open AI Logger"
          >
            <Sparkles className="w-6 h-6" />
          </button>
        </div>

        <Link href="/workout" className={`flex flex-col items-center p-2 mt-1 transition-colors ${pathname === '/workout' ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
          <Dumbbell className={`w-6 h-6 mb-1 ${pathname === '/workout' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-medium tracking-wide">Workout</span>
        </Link>
        <Link href="/profile" className={`flex flex-col items-center p-2 mt-1 transition-colors ${pathname === '/profile' ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
          <User className={`w-6 h-6 mb-1 ${pathname === '/profile' ? 'fill-current' : ''}`} />
          <span className="text-[10px] font-medium tracking-wide">Profile</span>
        </Link>
      </div>

      {/* AI Prompt Drawer (Mobile Fullscreen Modal style) */}
      {isPromptOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm sm:p-4 animate-in fade-in duration-200">
          <div 
            className="bg-zinc-50 dark:bg-zinc-950 w-full max-w-lg sm:rounded-3xl rounded-t-3xl p-6 pb-safe-bottom shadow-2xl relative animate-in slide-in-from-bottom-full duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-1.5 bg-zinc-300 dark:bg-zinc-800 rounded-full mx-auto mb-6 opacity-50" />
            
            <button 
              className="absolute top-6 right-6 p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 bg-zinc-100 dark:bg-zinc-900 rounded-full transition-colors"
              onClick={() => setIsPromptOpen(false)}
            >
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
            </button>
            <h3 className="text-xl font-bold mb-1 flex items-center gap-2 text-zinc-900 dark:text-zinc-50">
               <Sparkles className="w-5 h-5 text-indigo-500" />
               Log Activity
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              Type naturally. Let the AI do the heavy lifting.
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Textarea
                autoFocus
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="e.g. 'Ran 3km in 20min and ate an egg sandwich for breakfast'"
                className="resize-none h-32 bg-white/60 dark:bg-zinc-900/60 backdrop-blur-sm border-zinc-200 dark:border-zinc-800 rounded-xl text-base p-4 focus-visible:ring-indigo-500 focus-visible:ring-offset-0 focus:outline-none placeholder:text-zinc-400"
                disabled={isSubmitting}
              />
              <Button 
                type="submit" 
                disabled={isSubmitting || !promptText.trim()} 
                className="h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-500/25 w-full text-base font-semibold transition-all active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 animate-spin" /> Analyzing Entry...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Send className="w-5 h-5" /> Save Entry
                  </div>
                )}
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
