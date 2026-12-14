type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
};

export function AccentDots() {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" />
      <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-pink-400 to-purple-500" />
      <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500" />
    </div>
  );
}

export default function SectionHeader({ eyebrow, title, description, align = "left" }: SectionHeaderProps) {
  const centered = align === "center";
  return (
    <div className={`mb-12 sm:mb-16 ${centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <div className={`mb-5 flex items-center gap-3 ${centered ? "justify-center" : ""}`}>
        <AccentDots />
        <span className="text-xs font-semibold uppercase tracking-[0.3em] text-white/60">{eyebrow}</span>
      </div>
      <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl md:text-5xl">{title}</h2>
      {description ? (
        <p className="mt-4 text-pretty text-base leading-relaxed text-slate-300 sm:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
