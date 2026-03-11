"use client";

import { useState, useEffect } from "react";
import { X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function InstallPrompt() {
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    // Check if the user is on an iOS device
    const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(isIosDevice);

    // Check if the app is already installed (standalone mode)
    const isStandaloneMode = window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone;
    setIsStandalone(isStandaloneMode);

    // If it's already installed, we don't need to show the prompt
    if (isStandaloneMode) {
      return;
    }

    // Capture the beforeinstallprompt event for Android/Chrome
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Wait a bit before showing the prompt to not overwhelm the user immediately
      setTimeout(() => setShowPrompt(true), 3000);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // For iOS context, we can just show the prompt after a short delay since beforeinstallprompt isn't supported there
    if (isIosDevice && !isStandaloneMode) {
      setTimeout(() => setShowPrompt(true), 3000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // Show the native install prompt
      deferredPrompt.prompt();
      
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        console.log("User accepted the install prompt");
        setShowPrompt(false);
      } else {
        console.log("User dismissed the install prompt");
      }
      
      setDeferredPrompt(null);
    } else if (isIOS) {
      // It's iOS, the user has to do it manually, we show them instructions
      alert("To install: tap the Share button at the bottom of the screen, then select 'Add to Home Screen'.");
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
  };

  if (!showPrompt || isStandalone) {
    return null;
  }

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 animate-in slide-in-from-bottom-5 fade-in duration-500">
      <div className="bg-zinc-900/95 dark:bg-zinc-100/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl shadow-indigo-500/10 border border-zinc-800 dark:border-zinc-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="bg-indigo-500/20 p-2 rounded-xl flex-shrink-0">
            <Download className="w-6 h-6 text-indigo-500 dark:text-indigo-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-bold text-sm text-zinc-100 dark:text-zinc-900 truncate">
              Install AuraFitness
            </h4>
            <p className="text-xs text-zinc-400 dark:text-zinc-600 truncate">
              Add to Home Screen for the best experience
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button 
            onClick={handleInstallClick}
            size="sm" 
            className="bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg h-9 px-4 text-xs font-bold"
          >
            Add
          </Button>
          <button 
            onClick={handleDismiss}
            className="p-2 text-zinc-400 dark:text-zinc-500 hover:text-zinc-100 dark:hover:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
