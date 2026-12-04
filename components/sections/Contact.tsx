"use client";

import { useState, useRef, type FormEvent } from "react";
import { motion } from "framer-motion";
import { contact } from "@/lib/data";
import { WordReveal } from "@/components/scroll/WordReveal";
import { FadeUp } from "@/components/scroll/FadeUp";

type Status = "idle" | "sending" | "sent" | "error";

const links = [
  { label: "EMAIL",    display: contact.email,                    href: `mailto:${contact.email}` },
  { label: "LINKEDIN", display: "shreyas-kambhampati",             href: contact.linkedin },
  { label: "GITHUB",   display: "SVKambhampati",                   href: contact.github },
];

const inputClass =
  "w-full px-4 py-3 rounded-xl text-sm outline-none transition-colors duration-200 " +
  "bg-white/[0.05] border border-white/[0.08] focus:border-white/[0.22] text-[var(--text)] " +
  "placeholder:text-[rgba(239,239,237,0.28)]";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch(`https://formspree.io/f/${contact.formspreeId}`, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (res.ok) { setStatus("sent"); formRef.current?.reset(); }
      else setStatus("error");
    } catch { setStatus("error"); }
  }

  return (
    <section id="contact" className="relative z-10 py-24 md:py-32 px-6 sm:px-8 md:px-16 lg:px-24 pb-40 md:pb-48">
      <div className="max-w-3xl mx-auto text-center">

        {/* Section number */}
        <FadeUp>
          <p className="text-xs tracking-[0.2em] uppercase mb-4" style={{ color: "var(--text3)" }}>05</p>
        </FadeUp>

        {/* Heading — centered, full Instrument Serif */}
        <h2
          className="font-[family-name:var(--font-serif)] italic leading-none mb-6"
          style={{ fontSize: "clamp(3rem,7vw,6rem)", color: "var(--text)" }}
        >
          <WordReveal text={contact.heading} />
        </h2>

        {/* Kicker + sub */}
        <FadeUp delay={0.1}>
          <p className="text-xs tracking-[0.2em] uppercase mb-4" style={{ color: "var(--text2)" }}>
            {contact.kicker}
          </p>
          <p className="text-sm leading-relaxed mb-14 max-w-lg mx-auto" style={{ color: "var(--text2)" }}>
            {contact.sub}
          </p>
        </FadeUp>

        {/* Links — full-width rows with dividers */}
        <FadeUp delay={0.15}>
          <div className="mb-10 text-left">
            {links.map(({ label, display, href }) => (
              <a
                key={label}
                href={href}
                target={label !== "EMAIL" ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="group flex items-center justify-between py-4 border-b border-white/[0.08]"
              >
                <span className="text-xs tracking-[0.18em] uppercase" style={{ color: "var(--text3)" }}>
                  {label}
                </span>
                <span
                  className="text-sm transition-colors duration-200 group-hover:text-[var(--text)] group-focus-visible:text-[var(--text)]"
                  style={{ color: "var(--text2)" }}
                >
                  {display} ↗
                </span>
              </a>
            ))}
          </div>
        </FadeUp>

        {/* Form */}
        <FadeUp delay={0.2}>
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 p-6 rounded-2xl"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(12px)",
              WebkitBackdropFilter: "blur(12px)",
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1 text-left">
                <label htmlFor="contact-name" className="text-xs tracking-[0.15em] uppercase" style={{ color: "var(--text3)" }}>
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text" name="name" required placeholder="Your name"
                  autoComplete="name"
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col gap-1 text-left">
                <label htmlFor="contact-email" className="text-xs tracking-[0.15em] uppercase" style={{ color: "var(--text3)" }}>
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email" name="email" required placeholder="your@email.com"
                  autoComplete="email"
                  className={inputClass}
                />
              </div>
            </div>
            <div className="flex flex-col gap-1 text-left">
              <label htmlFor="contact-message" className="text-xs tracking-[0.15em] uppercase" style={{ color: "var(--text3)" }}>
                Message
              </label>
              <textarea
                id="contact-message"
                name="message" required rows={4} placeholder="What's on your mind?"
                className={`${inputClass} resize-none`}
              />
            </div>
            <motion.button
              type="submit"
              disabled={status === "sending" || status === "sent"}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3 rounded-xl text-sm font-medium transition-colors duration-200 disabled:opacity-60
                         bg-white/[0.10] border border-white/[0.14] text-[var(--text)]
                         hover:bg-white/[0.16] focus-visible:bg-white/[0.16]"
            >
              {status === "idle"    && "Send message →"}
              {status === "sending" && "Sending…"}
              {status === "sent"    && "Sent — thanks!"}
              {status === "error"   && "Something went wrong — try email"}
            </motion.button>

            {/* Screen-reader announcement of submit status */}
            <p aria-live="polite" className="sr-only">
              {status === "sending" && "Sending your message."}
              {status === "sent"    && "Your message was sent successfully."}
              {status === "error"   && "Sending failed. Please use the email link instead."}
            </p>
          </form>
        </FadeUp>
      </div>
    </section>
  );
}
