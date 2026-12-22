"use client";

import { useState } from "react";
import { Button, CtaLink } from "@/components/ui/button";

const topics = [
  "Mentoring",
  "Speaking",
  "Women in tech",
  "Engineering enablement",
  "Just saying hi",
] as const;

export function ContactTopics() {
  const [selected, setSelected] = useState<(typeof topics)[number]>("Just saying hi");

  return (
    <>
      <div className="contact-topics mt-7">
        <p className="mb-4 text-muted">Pick a topic to fill in your email subject.</p>
        <div role="group" aria-label="Email topic" className="flex flex-wrap justify-center gap-2">
          {topics.map((topic) => (
            <Button
              key={topic}
              type="button"
              variant="secondary"
              aria-pressed={selected === topic}
              onClick={() => setSelected(topic)}
              className="h-11 rounded-full aria-pressed:bg-accent aria-pressed:text-on-accent aria-pressed:underline underline-offset-4 aria-pressed:hover:bg-accent"
            >
              {topic}
            </Button>
          ))}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-4 justify-center">
        <CtaLink href={`mailto:caitlyn@holland.vip?subject=${encodeURIComponent(selected)}`}>
          Send Me an Email
        </CtaLink>
        <CtaLink
          href="https://www.linkedin.com/in/caitlyn-holland-debona-93140678/"
          tone="secondary"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </CtaLink>
      </div>
    </>
  );
}
