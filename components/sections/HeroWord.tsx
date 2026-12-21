"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const words = [
  "coach",
  "community builder",
  "bookworm",
  "maker",
  "Disney devotee",
  "people person",
  "lifelong learner",
];

function nextWord(index: number) {
  return (index + 1) % words.length;
}

export function HeroWord() {
  const [index, setIndex] = useState(0);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    // A focused button can announce name changes even with aria-live off.
    if (focused) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function syncRotation() {
      window.clearInterval(timer);
      if (!motion.matches) {
        timer = window.setInterval(() => setIndex(nextWord), 4000);
      }
    }
    syncRotation();
    motion.addEventListener("change", syncRotation);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener("change", syncRotation);
    };
  }, [focused]);

  return (
    <>
      <span className="hero-descriptors">{words.join(" · ")}</span>
      <Button
        type="button"
        variant="ghost"
        aria-live="off"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onClick={() => setIndex(nextWord)}
        className="hero-word h-11 gap-2 rounded-full bg-soft px-4 text-accent hover:bg-soft"
      >
        {words[index]}
        <RefreshCw aria-hidden="true" size={15} />
        <span className="sr-only">Next word</span>
      </Button>
    </>
  );
}
