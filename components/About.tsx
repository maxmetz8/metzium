"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import CardSwap, { Card } from "./CardSwap";
import SectionHeader from "@/components/SectionHeader";
import { ArrowRightIcon } from "@/components/icons";

export default function About() {
  const [cardDimensions, setCardDimensions] = useState({
    width: 420,
    height: 480,
    cardDistance: 44,
    verticalDistance: 32,
  });

  useEffect(() => {
    const updateDimensions = () => {
      if (window.innerWidth < 640) {
        // Mobile
        setCardDimensions({
          width: 260,
          height: 360,
          cardDistance: 26,
          verticalDistance: 18,
        });
      } else if (window.innerWidth < 1024) {
        // Tablet
        setCardDimensions({
          width: 340,
          height: 420,
          cardDistance: 34,
          verticalDistance: 24,
        });
      } else {
        // Desktop
        setCardDimensions({
          width: 420,
          height: 480,
          cardDistance: 44,
          verticalDistance: 32,
        });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    return () => window.removeEventListener("resize", updateDimensions);
  }, []);

  const cards = [
    {
      title: "One point of contact",
      text: "From the first conversation to installation and support: you deal with the same person who knows your project inside out.",
    },
    {
      title: "Technology that just works",
      text: "Smart home systems and websites built on proven technology, configured properly and easy to use every day.",
    },
    {
      title: "Honest advice",
      text: "We advise what fits your home or business and your budget, not what sells the most.",
    },
    {
      title: "Support after delivery",
      text: "Changes, expansions or questions later on? We stay available, so your system and website keep up with you.",
    },
  ];

  return (
    <section id="about" className="relative scroll-mt-24 overflow-hidden px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 lg:grid-cols-2">
        <div>
          <SectionHeader
            eyebrow="About"
            title="About Metzium"
            description="Metzium combines technical installation with software expertise. We make homes smarter with domotica that is easy to use, and help businesses online with websites and web apps that are fast, secure and well maintained."
          />
          <div className="-mt-6 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-300/90 px-5 py-2.5 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-300"
            >
              Get in touch
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              href="/#smart-home"
              className="inline-flex items-center rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white/90 transition hover:border-white/50 hover:text-white"
            >
              See solutions
            </Link>
          </div>
        </div>

        {/* Right card swap */}
        <div className="relative flex min-h-[420px] justify-center sm:min-h-[500px] lg:justify-end">
          <CardSwap
            width={cardDimensions.width}
            height={cardDimensions.height}
            cardDistance={cardDimensions.cardDistance}
            verticalDistance={cardDimensions.verticalDistance}
            delay={4500}
            pauseOnHover
          >
            {cards.map((card) => (
              <Card key={card.title} className="p-6 sm:p-10 text-white">
                <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.35em] text-white/80">Why Metzium?</div>
                <div className="mt-3 h-px w-full bg-white/20" />
                <h3 className="mt-6 sm:mt-8 text-xl sm:text-2xl font-semibold">{card.title}</h3>
                <p className="mt-4 sm:mt-5 text-xs sm:text-sm leading-relaxed text-white/80">
                  {card.text}
                </p>
              </Card>
            ))}
          </CardSwap>
        </div>
      </div>
    </section>
  );
}
