import { ArrowDown, Mail, Sparkle } from "lucide-react";
import { CtaLink } from "@/components/ui/button";
import { profile } from "@/lib/profile";
import { leadershipCount } from "./AboutSection";
import { HeroWord } from "./HeroWord";

const figures = [
  { label: "Years at SAS", value: "13+" },
  { label: "Years leading teams", value: "5+" },
  { label: "Leadership roles", value: leadershipCount },
];

function Monogram() {
  return (
    <div
      aria-hidden="true"
      className="relative isolate mx-auto w-36 sm:w-48 md:w-3/4 max-w-80 aspect-[4/5]"
    >
      <div className="hero-gold absolute -z-10 -inset-x-[15%] inset-y-[6%] bg-gold" />
      <div className="relative grid h-full place-items-center rounded-t-full rounded-b-3xl bg-accent text-on-accent shadow-xl">
        <div className="absolute inset-2 md:inset-3 rounded-[inherit] border border-current opacity-50" />
        <Sparkle className="absolute top-[14%] size-[10%] fill-current" />
        <span className="font-display text-6xl md:text-[clamp(5rem,10vw,9rem)] leading-none">
          CH
        </span>
        <div className="absolute bottom-[17%] flex items-center justify-center gap-2 w-full">
          <span className="w-1/6 border-t" />
          <Sparkle className="size-[5%] fill-current" />
          <span className="w-1/6 border-t" />
        </div>
      </div>
      <Sparkle className="absolute top-0 -right-[10%] size-[15%] fill-current text-accent" />
      <Sparkle className="absolute top-[14%] -right-[18%] size-[7%] fill-current text-accent" />
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="hero-section">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:px-8 md:grid-cols-[3fr_2fr] md:gap-10 md:py-20 lg:py-24">
        <div className="text-center md:text-left">
          <p className="font-ui inline-flex items-center gap-3 text-xs font-semibold tracking-[0.25em] uppercase text-accent">
            <span className="h-0.5 w-10 bg-gold" /> Hello, I’m
          </p>
          <h1 className="mt-3 font-display text-[clamp(3rem,14vw,5rem)] md:text-[clamp(3.5rem,7.6vw,6.75rem)] leading-none text-accent">
            {profile.name}
          </h1>
          <p className="mt-5 text-lg sm:text-xl lg:text-2xl font-semibold text-heading text-balance">
            Software Engineering Manager at SAS
          </p>
          <p className="mx-auto mt-3 max-w-md md:mx-0 text-lg lg:text-xl text-muted">
            {profile.tagline}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <span className="text-lg">I’m also a</span>
            <HeroWord />
          </div>
          <div className="mt-8 flex flex-wrap gap-3 justify-center md:justify-start">
            <CtaLink href="#about" className="rounded-full gap-2 px-5 shadow-sm">
              About Me <ArrowDown aria-hidden="true" size={16} />
            </CtaLink>
            <CtaLink
              href="#contact"
              tone="secondary"
              className="rounded-full gap-2 px-5 shadow-none"
            >
              <Mail aria-hidden="true" size={16} /> Get in Touch
            </CtaLink>
          </div>
        </div>
        <Monogram />
      </div>
      <div className="bg-band text-on-band font-ui">
        <dl className="mx-auto grid grid-cols-3 max-w-5xl py-6 text-center">
          {figures.map(({ label, value }) => (
            <div
              key={label}
              className="flex flex-col-reverse justify-end gap-2 px-2 border-current/25 border-l first:border-0"
            >
              <dt className="text-[0.625rem] sm:text-xs font-medium uppercase tracking-widest">
                {label}
              </dt>
              <dd className="text-3xl sm:text-4xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
