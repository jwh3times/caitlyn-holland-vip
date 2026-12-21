"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Role = {
  title: string;
  year: number;
  months: number;
  details: ReactNode;
};

export function ExperienceTimeline({ roles }: { roles: Role[] }) {
  const [selected, setSelected] = useState(0);
  const [showAll, setShowAll] = useState(false);

  return (
    <>
      <div className="experience-controls mb-6">
        <fieldset disabled={showAll} className="flex min-w-0 gap-1 sm:gap-2">
          <legend className="sr-only">Roles at SAS by start year</legend>
          {roles.map(({ title, year, months }, index) => (
            <label
              key={year}
              style={{ flexGrow: months }}
              className="flex min-w-0 basis-0 cursor-pointer has-disabled:cursor-default"
            >
              <input
                type="radio"
                name="sas-role"
                className="peer sr-only"
                checked={selected === index}
                onChange={() => setSelected(index)}
              />
              <span className="w-full rounded-lg bg-card text-accent text-center py-3 font-ui peer-checked:bg-accent peer-checked:text-on-accent peer-checked:underline underline-offset-4 peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2">
                <strong>{year}</strong>
                <span className="sr-only lg:not-sr-only lg:block lg:mt-2 lg:px-2 lg:text-sm">
                  {title}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="mt-4 flex justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-11 rounded-full aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:hover:bg-accent"
            aria-pressed={showAll}
            onClick={() => setShowAll(!showAll)}
          >
            Show all roles
          </Button>
        </div>
      </div>
      <div className="space-y-5">
        {roles.map(({ year, details }, index) => (
          <div key={year} className="experience-role" hidden={!showAll && selected !== index}>
            {details}
          </div>
        ))}
      </div>
    </>
  );
}
