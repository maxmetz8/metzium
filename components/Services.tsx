import Link from "next/link";
import SectionHeader from "@/components/SectionHeader";
import { ArrowRightIcon, CloudIcon, CodeIcon, DesignIcon, WrenchIcon } from "@/components/icons";

const SERVICES = [
  {
    Icon: DesignIcon,
    title: "Web design",
    category: "Design",
    description: "Responsive designs that look sharp on every screen and turn visitors into customers.",
    gradient: "from-blue-500 to-cyan-500",
    iconClass: "text-cyan-300 bg-cyan-400/10 ring-cyan-400/20",
    hoverBorder: "hover:border-cyan-400/50",
  },
  {
    Icon: CodeIcon,
    title: "Custom apps",
    category: "Development",
    description: "Web applications and dashboards built with modern technology, tailored to how you work.",
    gradient: "from-purple-500 to-pink-500",
    iconClass: "text-pink-300 bg-pink-400/10 ring-pink-400/20",
    hoverBorder: "hover:border-pink-400/50",
  },
  {
    Icon: CloudIcon,
    title: "Hosting",
    category: "Infrastructure",
    description: "Fast, secure hosting and deployments, including domain, SSL and monitoring.",
    gradient: "from-orange-500 to-yellow-500",
    iconClass: "text-yellow-300 bg-yellow-400/10 ring-yellow-400/20",
    hoverBorder: "hover:border-yellow-400/50",
  },
  {
    Icon: WrenchIcon,
    title: "Maintenance",
    category: "Support",
    description: "Updates, backups and support, so your website keeps running smoothly after launch.",
    gradient: "from-green-500 to-emerald-500",
    iconClass: "text-emerald-300 bg-emerald-400/10 ring-emerald-400/20",
    hoverBorder: "hover:border-emerald-400/50",
  },
];

export default function Services() {
  return (
    <section id="web-services" className="relative scroll-mt-24 px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            eyebrow="Web Services"
            title="From concept to launch"
            description="Websites and web apps for small businesses, from the first design to hosting and maintenance."
          />
          <Link
            href="/contact"
            className="mb-12 inline-flex items-center gap-2 self-start rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white/90 transition hover:border-white/50 hover:text-white sm:mb-16 lg:self-auto"
          >
            Discuss your website
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map(({ Icon, title, category, description, gradient, iconClass, hoverBorder }, index) => (
            <li
              key={title}
              className={`group relative flex min-h-64 flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.06] ${hoverBorder}`}
            >
              <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 transition duration-500 group-hover:opacity-[0.07]`} />
              <div className="relative flex items-start justify-between">
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ring-1 ${iconClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium tabular-nums text-white/30">0{index + 1}</span>
              </div>
              <span className="relative mt-6 text-xs font-semibold uppercase tracking-widest text-slate-500">{category}</span>
              <h3 className="relative mt-1 text-xl font-semibold text-white">{title}</h3>
              <p className="relative mt-3 text-sm leading-relaxed text-slate-400 transition group-hover:text-slate-300">
                {description}
              </p>
              <div
                className={`absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r ${gradient} transition-transform duration-500 group-hover:scale-x-100`}
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
