import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import {
  ArrowRightIcon,
  BlindsIcon,
  ClimateIcon,
  EnergyIcon,
  LightIcon,
  ShieldIcon,
  SpeakerIcon,
} from "@/components/icons";

const FEATURES = [
  {
    Icon: LightIcon,
    title: "Lighting",
    description: "Scenes, dimming and presence detection, so the right light is on exactly when you need it.",
    accent: "text-yellow-300 bg-yellow-400/10 ring-yellow-400/20",
  },
  {
    Icon: ClimateIcon,
    title: "Climate control",
    description: "Room-by-room heating and cooling that adapts to your schedule and saves energy automatically.",
    accent: "text-cyan-300 bg-cyan-400/10 ring-cyan-400/20",
  },
  {
    Icon: EnergyIcon,
    title: "Energy management",
    description: "Solar panels, home battery and EV charging working together, with clear insight into your usage.",
    accent: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/20",
  },
  {
    Icon: BlindsIcon,
    title: "Blinds & shading",
    description: "Sun shading that responds to weather and time of day, keeping your home cool and private.",
    accent: "text-orange-300 bg-orange-400/10 ring-orange-400/20",
  },
  {
    Icon: ShieldIcon,
    title: "Security & access",
    description: "Alarm, cameras, smart locks and intercom in one system, with notifications on your phone.",
    accent: "text-pink-300 bg-pink-400/10 ring-pink-400/20",
  },
  {
    Icon: SpeakerIcon,
    title: "Multiroom audio",
    description: "Music in every room, controlled from the same app as the rest of your home.",
    accent: "text-purple-300 bg-purple-400/10 ring-purple-400/20",
  },
];

const STEPS = [
  { title: "Consultation", description: "We discuss your home, your wishes and your budget." },
  { title: "Design & quote", description: "A clear plan and a transparent quote, without surprises." },
  { title: "Installation", description: "Professional installation and configuration, with a walkthrough at handover." },
  { title: "Support", description: "Questions, changes or expansion later on? We stay available." },
];

export default function SmartHome() {
  return (
    <section id="smart-home" className="relative scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader
          eyebrow="Smart Home · Domotica"
          title="A home that thinks along with you"
          description="We design and install smart home systems for new builds and existing homes: one system for lighting, climate, energy and security, controlled with a single app."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ Icon, title, description, accent }) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.06]"
            >
              <div className={`mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${accent}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400 transition group-hover:text-slate-300">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-6 sm:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <h3 className="text-2xl font-semibold text-white sm:text-3xl">How we work</h3>
              <p className="mt-3 text-slate-300">
                From first conversation to a fully working home, you have one point of contact.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 self-start rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:brightness-110 lg:self-auto"
            >
              Plan a consultation
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="relative">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-cyan-300/40 bg-cyan-400/10 text-sm font-semibold text-cyan-200">
                    {index + 1}
                  </span>
                  {index < STEPS.length - 1 ? (
                    <span className="hidden h-px flex-1 bg-gradient-to-r from-cyan-300/40 to-transparent lg:block" aria-hidden="true" />
                  ) : null}
                </div>
                <h4 className="mt-4 font-semibold text-white">{step.title}</h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-400">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
