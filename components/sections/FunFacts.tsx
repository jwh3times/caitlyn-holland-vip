"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const facts = [
  "I’m a “just one more chapter” kind of reader.",
  "I get as much joy from making things as I do from finishing them.",
  "I’d happily talk Disney and Harry Potter in the same conversation.",
  "I love asking people what they could talk about for hours.",
];

export function FunFacts() {
  const [index, setIndex] = useState(0);

  return (
    <div className="mt-10 text-center">
      <div className="facts-interactive">
        <Button
          type="button"
          className="h-12 rounded-full px-5 gap-2"
          onClick={() => setIndex((current) => (current + 1) % facts.length)}
        >
          <RefreshCw aria-hidden="true" className="size-4" />
          Tell me something fun
        </Button>
        <p
          role="status"
          aria-live="polite"
          className="mt-4 min-h-20 sm:min-h-14 text-balance text-lg text-heading"
        >
          {facts[index]}
        </p>
      </div>
      <div className="facts-static space-y-2 text-heading">
        {facts.map((fact) => (
          <p key={fact}>{fact}</p>
        ))}
      </div>
    </div>
  );
}
