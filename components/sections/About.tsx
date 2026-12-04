import Image from "next/image";
import { about } from "@/lib/data";
import { WordReveal } from "@/components/scroll/WordReveal";
import { FadeUp } from "@/components/scroll/FadeUp";

export function About() {
  return (
    <section id="about" className="relative z-10 py-24 md:py-32 px-6 sm:px-8 md:px-16 lg:px-24">
      <div className="max-w-6xl mx-auto">
        {/* Section label */}
        <p className="text-xs tracking-[0.2em] uppercase mb-4" style={{ color: "var(--text3)" }}>
          01
        </p>

        {/* Heading */}
        <h2 className="font-[family-name:var(--font-serif)] italic text-[clamp(2.5rem,6vw,5rem)] leading-none mb-16" style={{ color: "var(--text)" }}>
          <WordReveal text="About me" />
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1.7fr] gap-10 lg:gap-16 items-start md:items-stretch">
          {/* Photo */}
          <FadeUp delay={0.1} className="md:h-full">
            <div className="relative aspect-[3/4] md:aspect-auto md:h-full w-full max-w-xs rounded-2xl overflow-hidden"
              style={{ border: "1px solid var(--border)" }}>
              <Image
                src={about.photoSrc}
                alt={about.photoAlt}
                fill
                sizes="(max-width: 768px) 100vw, 320px"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0"
                style={{ background: "linear-gradient(to top, rgba(12,12,11,0.4) 0%, transparent 50%)" }} />
            </div>
          </FadeUp>

          {/* Bio */}
          <div className="flex flex-col gap-6">
            {about.bio.map((para, i) => (
              <FadeUp key={i} delay={0.1 + i * 0.08}>
                <p className="text-base md:text-lg leading-relaxed" style={{ color: i === 0 ? "var(--text)" : "var(--text2)" }}>
                  {para}
                </p>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
