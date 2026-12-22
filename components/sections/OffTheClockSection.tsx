import { BookOpen, Heart, MessageCircle, Scissors, Sparkle } from "lucide-react";
import { FunFacts } from "./FunFacts";

const interests = [
  {
    title: "Avid reader",
    icon: BookOpen,
    text: "I love the moment a book pulls me in and I forget I’m turning pages.",
  },
  {
    title: "Maker & crafter",
    icon: Scissors,
    text: "I like turning an idea into something I can hold. Figuring out how to make it is half the fun.",
  },
  {
    title: "Parks & Potions",
    icon: Heart,
    text: "I love Disney and Harry Potter. I’m always up for a conversation about the little details in those stories.",
  },
  {
    title: "People person",
    icon: MessageCircle,
    text: "I want to hear what you’re excited about. That’s where my favorite conversations start.",
  },
];

export function OffTheClockSection() {
  return (
    <section
      id="off-the-clock"
      aria-labelledby="story-title"
      className="section-surface py-16 md:py-20"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <p className="section-label text-center mb-3">Off the clock</p>
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <Sparkle
            aria-hidden="true"
            className="story-star size-5 shrink-0 fill-current text-accent"
          />
          <h2 id="story-title" className="section-title text-balance text-center">
            The rest of my story
          </h2>
          <Sparkle
            aria-hidden="true"
            className="story-star size-5 shrink-0 fill-current text-accent"
          />
        </div>
        <ul
          aria-labelledby="story-title"
          className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {interests.map(({ title, icon: Icon, text }) => (
            <li key={title} className="story-card rounded-3xl bg-card px-6 py-7 text-center">
              <span className="inline-flex size-14 items-center justify-center rounded-t-full rounded-b-xl bg-gold text-on-gold">
                <Icon aria-hidden="true" className="size-6" />
              </span>
              <h3 className="mt-4 font-ui text-lg font-semibold text-accent">{title}</h3>
              <p className="mt-2 text-muted leading-relaxed">{text}</p>
            </li>
          ))}
        </ul>
        <FunFacts />
      </div>
    </section>
  );
}
