"use client";

import { useState } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const strengths = [
  { name: "Learner", meaning: "I try out a new idea by putting it to work." },
  { name: "Developer", meaning: "I notice small signs of growth and name them out loud." },
  { name: "Empathy", meaning: "I listen for what’s hard to say." },
  { name: "Achiever", meaning: "I like ending the day with something finished." },
  { name: "Belief", meaning: "I let my values guide the choices I make." },
];

function StrengthCard({ name, meaning, rank }: { name: string; meaning: string; rank: number }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      aria-pressed={flipped}
      onClick={() => setFlipped((current) => !current)}
      className="about-interactive group h-full w-full whitespace-normal p-0 rounded-2xl perspective-normal"
    >
      <span className="grid size-full transform-3d motion-safe:transition-transform motion-safe:duration-500 group-aria-pressed:rotate-y-180">
        <span className="col-start-1 row-start-1 flex items-center justify-between gap-3 rounded-2xl bg-card p-5 text-accent backface-hidden lg:flex-col lg:justify-center">
          <span className="grid size-9 place-items-center rounded-full bg-gold text-on-gold">
            {rank}
          </span>{" "}
          <span className="text-lg font-semibold">{name}</span>
          <RotateCw aria-hidden="true" size={16} />
        </span>{" "}
        <span
          aria-hidden={!flipped}
          className="col-start-1 row-start-1 grid place-items-center rounded-2xl bg-accent text-on-accent p-5 rotate-y-180 backface-hidden"
        >
          {meaning}
        </span>
      </span>
    </Button>
  );
}

export function CliftonStrengths() {
  return (
    <div>
      <h3 id="about-strengths" className="section-label mb-5">
        CliftonStrengths
      </h3>
      <ol aria-labelledby="about-strengths" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {strengths.map(({ name, meaning }, index) => (
          <li key={name}>
            <StrengthCard name={name} meaning={meaning} rank={index + 1} />
            <p className="about-static">
              <strong>{name}</strong> {meaning}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
