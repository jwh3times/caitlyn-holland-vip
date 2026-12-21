"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

const filters = ["All", "Communities", "Programs", "Meredith College"] as const;
type Filter = (typeof filters)[number];

export type LeadershipEntry = {
  name: string;
  category: Exclude<Filter, "All">;
  details: string[];
};

function matches(filter: Filter, entry: LeadershipEntry) {
  return filter === "All" || filter === entry.category;
}

export function LeadershipFilters({ entries }: { entries: LeadershipEntry[] }) {
  const [selected, setSelected] = useState<Filter>("All");

  return (
    <>
      <div
        role="group"
        aria-label="Filter leadership"
        className="leadership-controls mb-8 flex flex-wrap justify-center gap-2"
      >
        {filters.map((filter) => (
          <Button
            key={filter}
            type="button"
            variant="secondary"
            aria-pressed={selected === filter}
            onClick={() => setSelected(filter)}
            className="h-11 gap-2 rounded-full aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:hover:bg-accent"
          >
            {filter}{" "}
            <span className="rounded-full bg-card text-accent px-2 text-xs leading-6">
              {entries.filter((entry) => matches(filter, entry)).length}
            </span>
          </Button>
        ))}
      </div>
      <ul aria-labelledby="leadership-title" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
          <li
            key={entry.name}
            hidden={!matches(selected, entry)}
            className="leadership-entry rounded-2xl bg-card p-6"
          >
            <p className="font-ui text-xs font-semibold tracking-widest uppercase text-accent mb-3">
              {entry.category}
            </p>
            <h3 className="text-xl font-semibold text-heading leading-snug">{entry.name}</h3>
            <p className="mt-2 text-muted">{entry.details.join(" · ")}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
