"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const practices = [
  {
    label: "Collaboration",
    explanation:
      "I bring the people who use a tool into the conversation before we decide what to build.",
  },
  {
    label: "Trust building",
    explanation:
      "I follow through on what I promise and speak up early when a plan needs to change.",
  },
  {
    label: "Coaching",
    explanation: "I ask questions first so people have room to find their own answers.",
  },
  {
    label: "Vision",
    explanation:
      "I ask the team to picture a better day for an engineer and describe what would be different.",
  },
  {
    label: "Strategy",
    explanation:
      "I look for the problem that slows down several teams and start with one small change we can test.",
  },
] as const;

export function HowILead() {
  const [selected, setSelected] = useState<(typeof practices)[number]>(practices[0]);

  return (
    <div className="rounded-3xl bg-card p-6 sm:p-8">
      <h3 id="how-i-lead" className="section-label mb-5">
        How I lead
      </h3>
      <div className="about-interactive">
        <div role="group" aria-labelledby="how-i-lead" className="flex flex-wrap gap-2">
          {practices.map((practice) => (
            <Button
              key={practice.label}
              type="button"
              variant="secondary"
              aria-pressed={practice === selected}
              onClick={() => setSelected(practice)}
              className="group h-11 rounded-full bg-soft text-accent aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:hover:bg-accent"
            >
              <Check
                aria-hidden="true"
                size={16}
                className="mr-1 hidden group-aria-pressed:block"
              />
              {practice.label}
            </Button>
          ))}
        </div>
        <p role="status" className="mt-6 min-h-24 text-lg leading-relaxed text-heading">
          {selected.explanation}
        </p>
      </div>
      <dl className="about-static space-y-4">
        {practices.map(({ label, explanation }) => (
          <div key={label}>
            <dt className="font-semibold">{label}</dt>
            <dd>{explanation}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
