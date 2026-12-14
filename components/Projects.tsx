"use client";

import Link from "next/link";
import MagicBento from "./MagicBento";
import SectionHeader from "@/components/SectionHeader";
import { ArrowRightIcon } from "@/components/icons";

export default function Projects() {
  return (
    <section id="featured-projects" className="relative scroll-mt-24 overflow-hidden px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
      <div className="relative mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            eyebrow="Projects"
            title="Featured projects"
            description="A selection of builds that combine clean design with reliable engineering."
          />
          <Link
            href="/contact"
            className="mb-12 inline-flex items-center gap-2 self-start rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white/90 transition hover:border-white/50 hover:text-white sm:mb-16 lg:self-auto"
          >
            Start a project
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/5 shadow-[0_30px_90px_rgba(0,0,0,0.45)] backdrop-blur-md">
          <div className="p-4 sm:p-6 md:p-8">
            <MagicBento
              textAutoHide={true}
              enableStars={false}
              enableSpotlight
              enableBorderGlow={true}
              enableTilt={false}
              enableMagnetism={false}
              clickEffect
              spotlightRadius={290}
              particleCount={12}
              glowColor="132, 0, 255"
              disableAnimations={false}
            />
          </div>
          <div className="pointer-events-none absolute inset-0 rounded-[28px] ring-1 ring-white/10" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-black/10 via-slate-900/10 to-black/20" />
        </div>
      </div>
    </section>
  );
}
