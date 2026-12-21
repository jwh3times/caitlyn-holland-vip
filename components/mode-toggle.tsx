"use client";

import { Sun, Moon } from "lucide-react";

import { useThemeToggle } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";

const pill = "h-11 w-16 rounded-full bg-gold text-on-gold hover:bg-gold hover:shadow-md";

export function ModeToggle() {
  const { mounted, isDark, toggle } = useThemeToggle();

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" className={pill} aria-hidden tabIndex={-1}>
        <Sun className="h-5 w-5" />
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className={pill}
      onClick={toggle}
      aria-label={isDark ? "Activate light mode" : "Activate dark mode"}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
}
