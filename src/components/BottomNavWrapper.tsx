"use client";

import { usePathname } from "next/navigation";
import { BottomNav } from "./BottomNav";

export function BottomNavWrapper() {
  const pathname = usePathname();
  
  // Hide on landing page and api routes
  if (pathname === "/" || pathname.startsWith("/api")) {
    return null;
  }
  
  return <BottomNav />;
}
