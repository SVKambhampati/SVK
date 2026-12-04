"use client";

import { MotionConfig } from "framer-motion";

// Honors prefers-reduced-motion across every Framer Motion animation on the site.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
