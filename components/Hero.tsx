"use client";

import Image from "next/image";
import Link from "next/link";
import Orb from "@/components/Orb";
import { ArrowRightIcon } from "@/components/icons";
import MetziumLogoWhite from "@/images/Metzium Logo png.png";

export default function Hero() {
  return (
    <section id="home" className="relative flex h-dvh min-h-[600px] flex-col items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-x-2 top-2 bottom-6 overflow-hidden rounded-[24px] border border-white/10 bg-black/40 sm:inset-x-4">
        <Orb hoverIntensity={2} rotateOnHover hue={0} forceHoverState={false} backgroundColor="#000000" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-950/80 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-white/80 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Smart home &amp; web solutions in the Netherlands
        </div>

        <h1 className="sr-only">Metzium – Smart home and web services</h1>
        <div className="relative mx-auto mb-6 h-14 w-56 sm:h-20 sm:w-80" aria-hidden="true">
          <Image
            src={MetziumLogoWhite}
            alt=""
            fill
            priority
            className="object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
          />
        </div>

        <p className="mx-auto max-w-2xl text-balance text-base leading-relaxed text-white/85 drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)] sm:text-lg md:text-xl">
          Smart home installations that make your house comfortable and energy-efficient, and websites that help your business grow.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/#smart-home"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-7 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:brightness-110 sm:w-auto"
          >
            Smart Home
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
          <Link
            href="/#web-services"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-white/20 sm:w-auto"
          >
            Web Services
          </Link>
        </div>
      </div>

      <a
        href="#smart-home"
        aria-label="Scroll down"
        className="absolute bottom-10 left-1/2 z-10 hidden -translate-x-1/2 text-white/50 transition hover:text-white sm:block"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6 animate-bounce" fill="none" stroke="currentColor" strokeWidth={1.6}>
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  );
}
